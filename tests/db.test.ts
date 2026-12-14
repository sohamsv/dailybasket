// Database rules, run against the LOCAL Supabase only.
// Run with: npx supabase db reset, then npm run test:db
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { before, test } from "node:test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const status = execSync("npx supabase status -o env", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
const local = Object.fromEntries([...status.matchAll(/^(\w+)="(.*)"$/gm)].map((m) => [m[1], m[2]]));
if (!/127\.0\.0\.1|localhost/.test(local.API_URL ?? "")) throw new Error("Tests only run against a local database");

const options = { auth: { persistSession: false, autoRefreshToken: false } };
const service = createClient(local.API_URL, local.SERVICE_ROLE_KEY, options);
const visitor = createClient(local.API_URL, local.ANON_KEY, options);

type Person = { id: string; db: SupabaseClient };
type Slot = { id: number; status: string; booked: number };

let categoryId: number;
let slotIds: number[];

async function person(role: "user" | "admin" = "user"): Promise<Person> {
  const email = `${randomUUID()}@example.com`;
  const password = randomUUID();
  const created = await service.auth.admin.createUser({ email, password, email_confirm: true });
  assert.ifError(created.error);
  const id = created.data.user!.id;
  if (role === "admin") assert.ifError((await service.from("profiles").update({ role }).eq("id", id)).error);
  const db = createClient(local.API_URL, local.ANON_KEY, options);
  assert.ifError((await db.auth.signInWithPassword({ email, password })).error);
  return { id, db };
}

async function product(price: number, stock: number) {
  const { data, error } = await service
    .from("products")
    .insert({ category_id: categoryId, name: `Test ${randomUUID()}`, unit: "1 kg", price, stock })
    .select("id")
    .single();
  assert.ifError(error);
  return data!.id as number;
}

async function addToCart(who: Person, productId: number, quantity = 1) {
  const { error } = await who.db.from("cart_items").insert({ user_id: who.id, product_id: productId, quantity });
  assert.ifError(error);
}

function order(who: Person, slotId: number, total: number, coupon = "") {
  return who.db.rpc("place_order", {
    p_address_line: "12 MG Road",
    p_city: "Pune",
    p_pincode: "411001",
    p_slot_id: slotId,
    p_coupon_code: coupon,
    p_expected_total: total,
  });
}

const stockOf = async (id: number) =>
  (await service.from("products").select("stock").eq("id", id).single()).data!.stock as number;

/** Each test takes its own empty slot for tomorrow. */
function nextSlot() {
  const id = slotIds.pop();
  assert.ok(id, "ran out of empty slots: run npx supabase db reset");
  return id;
}

before(async () => {
  const category = await service
    .from("categories")
    .upsert({ name: "Test", slug: "test" }, { onConflict: "slug" })
    .select("id")
    .single();
  assert.ifError(category.error);
  categoryId = category.data!.id;

  const coupon = await service
    .from("coupons")
    .upsert({ code: "FIRST10", percent: 10, minimum: 499, expiry: "2099-01-01" }, { onConflict: "code" });
  assert.ifError(coupon.error);

  const { db } = await person();
  const { data, error } = await db.rpc("get_slots");
  assert.ifError(error);
  assert.equal((data as Slot[]).length, 12, "six slots for today and six for tomorrow");
  slotIds = (data as Slot[]).slice(6).filter((s) => s.status === "open" && s.booked === 0).map((s) => s.id);
});

test("a visitor can read products but no user data", async () => {
  const id = await product(50, 5);
  const products = await visitor.from("products").select("id").eq("id", id);
  assert.ifError(products.error);
  assert.equal(products.data!.length, 1);
  for (const table of ["profiles", "cart_items", "orders", "coupons"]) {
    assert.ok((await visitor.from(table).select("*")).error, `${table} must be closed`);
  }
  assert.ok((await visitor.rpc("get_slots")).error);
});

test("a shopper cannot change their role, others' rows, prices, limits or orders", async () => {
  const [mine, other] = [await person(), await person()];
  const id = await product(50, 5);
  await addToCart(other, id);

  assert.ok((await mine.db.from("profiles").update({ role: "admin" }).eq("id", mine.id)).error);
  assert.equal((await mine.db.from("cart_items").select("*").eq("user_id", other.id)).data!.length, 0);
  assert.equal((await mine.db.from("profiles").select("*")).data!.length, 1);
  await mine.db.from("products").update({ price: 1 }).eq("id", id);
  assert.equal((await service.from("products").select("price").eq("id", id).single()).data!.price, 50);
  assert.ok((await mine.db.from("products").insert({ category_id: categoryId, name: "x", unit: "1 kg", price: 1, stock: 1 })).error);
  assert.ok((await mine.db.from("delivery_slots").update({ start_time: "09:00" }).eq("id", slotIds[0])).error);
  await mine.db.from("delivery_slots").update({ capacity: 0 }).eq("id", slotIds[0]);
  assert.equal((await service.from("delivery_slots").select("capacity").eq("id", slotIds[0]).single()).data!.capacity, 10);
  assert.ok((await mine.db.from("orders").insert({ user_id: mine.id, slot_id: slotIds[0] })).error);
  assert.ok((await mine.db.rpc("coupon_discount", { p_user: mine.id, p_code: "FIRST10", p_subtotal: 1000 })).error);
});

test("cart quantity cannot exceed stock", async () => {
  const who = await person();
  const id = await product(50, 2);
  const { error } = await who.db.from("cart_items").insert({ user_id: who.id, product_id: id, quantity: 3 });
  assert.equal(error?.message, "OUT_OF_STOCK");
});

test("an order below Rs 199 is refused and nothing changes", async () => {
  const who = await person();
  const id = await product(100, 5);
  await addToCart(who, id);
  // A refused order books nothing, so this does not use up a slot.
  const result = await order(who, slotIds[0], 100);
  assert.equal(result.error?.message, "BELOW_MINIMUM");
  assert.equal(await stockOf(id), 5);
  assert.equal((await who.db.from("cart_items").select("*")).data!.length, 1);
});

test("a good order saves lines, reduces stock and empties the cart", async () => {
  const who = await person();
  const id = await product(300, 5);
  await addToCart(who, id, 2);
  const slot = nextSlot();

  assert.equal((await order(who, slot, 1)).error?.message, "PRICE_CHANGED");
  assert.equal((await who.db.rpc("check_coupon", { p_code: "first10" })).data, 60);
  const result = await order(who, slot, 540, "FIRST10");
  assert.ifError(result.error);

  const saved = await who.db.from("orders").select("*, order_items(*)").eq("id", result.data).single();
  assert.equal(saved.data!.total, 540);
  assert.equal(saved.data!.order_items[0].price, 300);
  assert.equal(await stockOf(id), 3);
  assert.equal((await who.db.from("cart_items").select("*")).data!.length, 0);

  await addToCart(who, id);
  assert.equal((await who.db.rpc("check_coupon", { p_code: "FIRST10" })).error?.message, "COUPON_NOT_FIRST");
});

test("only one of two shoppers gets the last place in a slot", async () => {
  const [a, b] = [await person(), await person()];
  const id = await product(250, 10);
  await addToCart(a, id);
  await addToCart(b, id);
  const slot = nextSlot();
  await service.from("delivery_slots").update({ capacity: 1 }).eq("id", slot);

  const results = await Promise.all([order(a, slot, 250), order(b, slot, 250)]);
  assert.deepEqual(results.map((r) => r.error?.message ?? "ok").sort(), ["SLOT_FULL", "ok"]);
  const slots = (await a.db.rpc("get_slots")).data as Slot[];
  assert.equal(slots.find((s) => s.id === slot)!.status, "full");
});

test("only one of two shoppers gets the last unit", async () => {
  const [a, b] = [await person(), await person()];
  const id = await product(250, 1);
  await addToCart(a, id);
  await addToCart(b, id);
  const slot = nextSlot();
  const results = await Promise.all([order(a, slot, 250), order(b, slot, 250)]);
  assert.deepEqual(results.map((r) => r.error?.message ?? "ok").sort(), ["OUT_OF_STOCK", "ok"]);
  assert.equal(await stockOf(id), 0);
});

test("pressing Pay twice places one order", async () => {
  const who = await person();
  const id = await product(600, 5);
  await addToCart(who, id);
  const slot = nextSlot();
  const results = await Promise.all([order(who, slot, 540, "FIRST10"), order(who, slot, 540, "FIRST10")]);
  assert.deepEqual(results.map((r) => r.error?.message ?? "ok").sort(), ["CART_EMPTY", "ok"]);
});

test("cancelling returns stock and the slot place, for the owner only", async () => {
  const [owner, other] = [await person(), await person()];
  const id = await product(250, 4);
  await addToCart(owner, id);
  const slot = nextSlot();
  await service.from("delivery_slots").update({ capacity: 1 }).eq("id", slot);
  const placed = await order(owner, slot, 250);
  assert.ifError(placed.error);

  assert.equal((await other.db.from("orders").select("*").eq("id", placed.data)).data!.length, 0);
  assert.equal((await other.db.rpc("cancel_order", { p_order_id: placed.data })).error?.message, "NOT_FOUND");
  assert.ifError((await owner.db.rpc("cancel_order", { p_order_id: placed.data })).error);
  assert.equal(await stockOf(id), 4);
  const slots = (await owner.db.rpc("get_slots")).data as Slot[];
  assert.equal(slots.find((s) => s.id === slot)!.status, "open");
});

test("only an admin moves status, one step at a time", async () => {
  const [who, admin] = [await person(), await person("admin")];
  const id = await product(250, 4);
  await addToCart(who, id);
  const placed = await order(who, nextSlot(), 250);
  const move = (p: Person, p_from: string, p_to: string) =>
    p.db.rpc("set_order_status", { p_order_id: placed.data, p_from, p_to });

  assert.equal((await move(who, "placed", "packed")).error?.message, "FORBIDDEN");
  assert.equal((await move(admin, "placed", "delivered")).error?.message, "BAD_STATUS");
  assert.ifError((await move(admin, "placed", "packed")).error);
  assert.equal((await move(admin, "placed", "packed")).error?.message, "STATUS_CHANGED");
});

test("a deactivated product stays visible only to someone who has it in their cart", async () => {
  const [holder, other] = [await person(), await person()];
  const id = await product(50, 5);
  await addToCart(holder, id);
  await service.from("products").update({ active: false }).eq("id", id);
  assert.equal((await holder.db.from("products").select("id").eq("id", id)).data!.length, 1);
  assert.equal((await other.db.from("products").select("id").eq("id", id)).data!.length, 0);
  assert.equal((await visitor.from("products").select("id").eq("id", id)).data!.length, 0);
});

test("recipe requests are limited to 10 a day", async () => {
  const who = await person();
  for (let i = 0; i < 10; i++) assert.equal((await who.db.rpc("use_ai_request")).data, true);
  assert.equal((await who.db.rpc("use_ai_request")).data, false);
});

test("only an admin can upload and remove product images", async () => {
  const [who, admin] = [await person(), await person("admin")];
  const path = `products/${randomUUID()}.png`;
  const png = new Blob([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])], { type: "image/png" });
  const bucket = (p: Person) => p.db.storage.from("product-images");

  assert.ok((await bucket(who).upload(path, png)).error, "a shopper must not upload");
  assert.ifError((await bucket(admin).upload(path, png)).error);
  assert.equal((await bucket(who).remove([path])).data?.length ?? 0, 0, "a shopper must not remove");
  const removed = await bucket(admin).remove([path]);
  assert.ifError(removed.error);
  assert.equal(removed.data!.length, 1, "the admin's remove must delete the file");
});
