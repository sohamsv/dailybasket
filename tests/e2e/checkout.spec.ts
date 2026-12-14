import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { deleteAccount, fill, logIn, newAccount, openMenu, service } from "./helpers";

const productName = `E2E checkout ${randomUUID().slice(0, 8)}`;
const accounts: ReturnType<typeof newAccount>[] = [];
let productId: number;
let slot: { id: number; capacity: number };

/** A signed-up account and a database client signed in as it. */
async function shopper() {
  const account = newAccount();
  const created = await service.auth.admin.createUser({ ...account, email_confirm: true, user_metadata: { name: account.name } });
  expect(created.error).toBeNull();
  accounts.push(account);
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false } });
  expect((await db.auth.signInWithPassword(account)).error).toBeNull();
  return { ...account, id: created.data.user!.id, db };
}
type Shopper = Awaited<ReturnType<typeof shopper>>;

const addToCart = async (who: Shopper, quantity: number) =>
  expect((await who.db.from("cart_items").insert({ user_id: who.id, product_id: productId, quantity })).error).toBeNull();

const order = (who: Shopper, slotId: number, total: number) =>
  who.db.rpc("place_order", { p_address_line: "12 MG Road", p_city: "Pune", p_pincode: "411001", p_slot_id: slotId, p_coupon_code: "", p_expected_total: total });

const shown = (page: Page, text: string | RegExp) => page.getByText(text).filter({ visible: true });

async function logOut(page: Page) {
  await openMenu(page);
  await page.getByRole("button", { name: "Log out" }).click();
  // A CSS locator also counts the link while the open menu hides it from screen readers.
  await expect(page.locator('header a[href="/cart"]')).toHaveCount(0);
}

// Uses its own product, and tomorrow's last slot.
test.beforeAll(async () => {
  const category = (await service.from("categories").select("id").eq("slug", "dairy").single()).data!;
  const product = await service.from("products").insert({ category_id: category.id, name: productName, unit: "1 kg", price: 100, stock: 50 }).select("id").single();
  expect(product.error).toBeNull();
  productId = product.data!.id;

  const probe = await shopper();
  const slots = (await probe.db.rpc("get_slots")).data as { id: number; capacity: number }[];
  slot = slots[slots.length - 1];
});

// Removes everything the tests made, orders first, and puts the slot limit back.
test.afterAll(async () => {
  if (slot) await service.from("delivery_slots").update({ capacity: slot.capacity }).eq("id", slot.id);
  const users = (await service.auth.admin.listUsers({ perPage: 1000 })).data.users;
  for (const account of accounts) {
    const id = users.find((u) => u.email === account.email)?.id;
    if (id) await service.from("orders").delete().eq("user_id", id);
  }
  await service.from("cart_items").delete().eq("product_id", productId);
  for (const account of accounts) await deleteAccount(account.email);
  await service.from("products").delete().eq("id", productId);
});

test("a new account can fill a basket, keep it, check out and see the order", async ({ page }) => {
  const account = newAccount();
  accounts.push(account);
  await page.goto("/signup");
  await fill(page, { Name: account.name, Email: account.email, Password: account.password });
  await page.getByRole("main").getByRole("button", { name: "Sign up" }).click();
  await expect(page).toHaveURL("/");

  await page.goto(`/products?q=${encodeURIComponent(productName)}`);
  await page.getByRole("button", { name: `Add ${productName} to cart` }).click();
  await page.getByRole("link", { name: /^Cart, 1 items/ }).filter({ visible: true }).click();
  await expect(shown(page, "Add Rs 99 more to check out.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Checkout", exact: true })).toBeDisabled();

  await page.getByRole("button", { name: `Increase quantity of ${productName}` }).click();
  await expect(shown(page, "You can check out.")).toBeVisible();

  // The basket is saved with the account.
  await logOut(page);
  await logIn(page, account.email, account.password);
  await page.goto("/cart");
  await page.getByRole("link", { name: "Checkout", exact: true }).click();

  await expect(page.getByText("Add an address")).toBeVisible();
  await fill(page, { "Address line": "12 MG Road", City: "Pune", Pincode: "411001" });
  await expect(page.getByText("Pick a slot")).toBeVisible();
  await page.getByRole("button", { name: "Tomorrow" }).click();
  await page.locator('input[name="slot"]:enabled').first().check();
  await page.getByRole("button", { name: "Pay Rs 200" }).click();

  await expect(page).toHaveURL(/\/orders\/\d+\?placed=1/);
  await expect(shown(page, "Order placed. We'll deliver in your chosen slot.")).toBeVisible();
  await expect(shown(page, `${productName} · 1 kg × 2`)).toBeVisible();
  await expect(shown(page, /^Tomorrow, /)).toBeVisible();

  await page.goto("/orders");
  await expect(shown(page, "2 items · Rs 200")).toBeVisible();
  await page.goto("/cart");
  await expect(shown(page, "Your basket is empty.")).toBeVisible();
});

test("database rules: minimum order, last place, and a full slot shows Full", async ({ page }) => {
  const small = await shopper();
  await addToCart(small, 1);
  expect((await order(small, slot.id, 100)).error?.message).toBe("BELOW_MINIMUM");

  const [a, b] = [await shopper(), await shopper()];
  await addToCart(a, 2);
  await addToCart(b, 2);
  const booked = ((await a.db.rpc("get_slots")).data as { id: number; booked: number }[]).find((s) => s.id === slot.id)!.booked;
  await service.from("delivery_slots").update({ capacity: booked + 1 }).eq("id", slot.id);
  const results = await Promise.all([order(a, slot.id, 200), order(b, slot.id, 200)]);
  expect(results.map((r) => r.error?.message ?? "ok").sort()).toEqual(["SLOT_FULL", "ok"]);

  // The one who missed out still has a basket, and sees the slot as Full at checkout.
  const loser = results[0].error ? a : b;
  await logIn(page, loser.email, loser.password);
  await page.goto("/checkout");
  await page.getByRole("button", { name: "Tomorrow" }).click();
  const full = page.locator("label").filter({ has: page.locator(`input[value="${slot.id}"]`) });
  await expect(full).toContainText("Full");
  await expect(full.getByRole("radio")).toBeDisabled();
});

test("orders are private, and the admin sees them by slot and sets limits", async ({ page }) => {
  const [owner, other] = [await shopper(), await shopper()];
  await addToCart(owner, 2);
  await service.from("delivery_slots").update({ capacity: slot.capacity }).eq("id", slot.id);
  const placed = await order(owner, slot.id, 200);
  expect(placed.error).toBeNull();

  await logIn(page, other.email, other.password);
  await page.goto(`/orders/${placed.data}`);
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await logOut(page);

  await logIn(page, process.env.SEED_ADMIN_EMAIL!, process.env.SEED_ADMIN_PASSWORD!);
  await page.goto("/admin/orders?date=tomorrow");
  const number = (await service.from("orders").select("number").eq("id", placed.data).single()).data!.number;
  await expect(shown(page, `#${number}`)).toBeVisible();
  await expect(shown(page, /^Tomorrow, .* · /).first()).toBeVisible();

  // Limit 0 closes the slot to new orders.
  await page.goto("/admin/slots?day=tomorrow");
  await page.getByRole("spinbutton").filter({ visible: true }).last().fill("0");
  await page.getByRole("button", { name: /^Save limit for/ }).filter({ visible: true }).last().click();
  await expect.poll(async () => (await service.from("delivery_slots").select("capacity").eq("id", slot.id).single()).data!.capacity).toBe(0);
});
