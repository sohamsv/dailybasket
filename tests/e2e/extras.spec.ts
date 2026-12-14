import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { deleteAccount, fill, logIn, newAccount, service } from "./helpers";

const tag = randomUUID().slice(0, 8);
const expired = `OLD${tag}`.toUpperCase();
const accounts: ReturnType<typeof newAccount>[] = [];
const products: number[] = [];
let first: number;
let second: number;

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

async function setCart(who: Shopper, items: [number, number][]) {
  await service.from("cart_items").delete().eq("user_id", who.id);
  const rows = items.map(([product_id, quantity]) => ({ user_id: who.id, product_id, quantity }));
  expect((await who.db.from("cart_items").insert(rows)).error).toBeNull();
}

/** Places an order for the current cart in the first open slot of tomorrow. */
async function orderByApi(who: Shopper, total: number) {
  const slots = (await who.db.rpc("get_slots")).data as { id: number; status: string }[];
  const slot = slots.slice(6).find((s) => s.status === "open")!;
  const placed = await who.db.rpc("place_order", {
    p_address_line: "12 MG Road", p_city: "Pune", p_pincode: "411001", p_slot_id: slot.id, p_coupon_code: "", p_expected_total: total,
  });
  expect(placed.error).toBeNull();
  return placed.data as number;
}

const shown = (page: Page, text: string | RegExp) => page.getByText(text).filter({ visible: true });

async function applyCoupon(page: Page, code: string) {
  await page.getByLabel("Coupon code").filter({ visible: true }).fill(code);
  await page.getByRole("button", { name: "Apply", exact: true }).click();
}

test.beforeAll(async () => {
  const category = (await service.from("categories").select("id").eq("slug", "dairy").single()).data!;
  for (const [name, price] of [["first", 100], ["second", 80]] as const) {
    const made = await service.from("products").insert({ category_id: category.id, name: `E2E ${name} ${tag}`, unit: "1 kg", price, stock: 50 }).select("id").single();
    expect(made.error).toBeNull();
    products.push(made.data!.id);
  }
  [first, second] = products;
  expect((await service.from("coupons").insert({ code: expired, percent: 10, minimum: 0, expiry: "2000-01-01" })).error).toBeNull();
});

test.afterAll(async () => {
  const users = (await service.auth.admin.listUsers({ perPage: 1000 })).data.users;
  for (const account of accounts) {
    const id = users.find((u) => u.email === account.email)?.id;
    if (id) await service.from("orders").delete().eq("user_id", id);
  }
  await service.from("cart_items").delete().in("product_id", products);
  for (const account of accounts) await deleteAccount(account.email);
  await service.from("products").delete().in("id", products);
  await service.from("coupons").delete().eq("code", expired);
});

test("coupons: each refusal is explained, and the discount is saved on a first order only", async ({ page }) => {
  const who = await shopper();
  await setCart(who, [[first, 2]]);
  await logIn(page, who.email, who.password);
  await page.goto("/checkout");

  await applyCoupon(page, "NOPE");
  await expect(shown(page, "We don't recognise that code.")).toBeVisible();
  await applyCoupon(page, expired);
  await expect(shown(page, "This code has expired.")).toBeVisible();
  await applyCoupon(page, "FIRST10");
  await expect(shown(page, "This code needs a basket above Rs 499.")).toBeVisible();

  await setCart(who, [[first, 6]]);
  await page.reload();
  await applyCoupon(page, "first10");
  await expect(shown(page, "✓ FIRST10 applied")).toBeVisible();
  await fill(page, { "Address line": "12 MG Road", City: "Pune", Pincode: "411001" });
  await page.getByRole("button", { name: "Tomorrow" }).click();
  await page.locator('input[name="slot"]:enabled').first().check();
  await page.getByRole("button", { name: "Pay Rs 540" }).click();
  await expect(page).toHaveURL(/\/orders\/\d+\?placed=1/);
  await expect(shown(page, "−Rs 60")).toBeVisible();

  await setCart(who, [[first, 6]]);
  await page.goto("/checkout");
  await applyCoupon(page, "FIRST10");
  await expect(shown(page, "This code is only for your first order.")).toBeVisible();
});

test("buy again names what is out of stock, offers substitutes, and is for the owner only", async ({ page }) => {
  const [owner, other] = [await shopper(), await shopper()];
  await setCart(owner, [[first, 2], [second, 1]]);
  const order = await orderByApi(owner, 280);
  await service.from("products").update({ stock: 0 }).eq("id", second);
  try {
    await logIn(page, owner.email, owner.password);
    await page.goto(`/orders/${order}`);
    await page.getByRole("button", { name: /^Buy order \d+ again$/ }).click();
    await expect(page).toHaveURL(/\/cart\?from=/);
    await expect(shown(page, "1 item added to your basket from order #")).toBeVisible();
    await expect(shown(page, `Not added: E2E second ${tag} is out of stock or no longer sold.`)).toBeVisible();
    await expect(page.getByRole("region", { name: `Instead of E2E second ${tag}` })).toBeVisible();

    await page.goto(`/products/${second}`);
    await expect(page.getByRole("region", { name: "You could try" }).getByRole("listitem")).toHaveCount(2);

    // Another shopper pressing their own button, with the request changed to name this order.
    await setCart(other, [[first, 2]]);
    await orderByApi(other, 200);
    await page.context().clearCookies();
    await logIn(page, other.email, other.password);
    await page.goto("/orders");
    await page.route("**/orders", async (route) => {
      const request = route.request();
      if (request.method() !== "POST") return route.continue();
      await route.continue({ postData: `[${order}]` });
    });
    await page.getByRole("button", { name: /^Buy order \d+ again$/ }).click();
    await expect(shown(page, "We couldn't find that order.")).toBeVisible();
    expect((await service.from("cart_items").select("*").eq("user_id", other.id)).data).toEqual([]);
  } finally {
    await service.from("products").update({ stock: 50 }).eq("id", second);
  }
});

test("use my location fills city and pincode, or explains why not", async ({ page, context }) => {
  const who = await shopper();
  await setCart(who, [[first, 2]]);
  await logIn(page, who.email, who.password);
  // The real service is meant for device locations only, so it is faked here.
  await page.route("https://api.bigdatacloud.net/**", (route) => route.fulfill({ json: { city: "Pune", postcode: "411001" } }));

  await page.goto("/checkout");
  await page.getByRole("button", { name: "Use my location" }).click();
  await expect(shown(page, "We couldn't get your location. Please type your address.")).toBeVisible();

  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation({ latitude: 18.52, longitude: 73.85 });
  await page.getByRole("button", { name: "Use my location" }).click();
  await expect(page.getByLabel("City", { exact: true })).toHaveValue("Pune");
  await expect(page.getByLabel("Pincode", { exact: true })).toHaveValue("411001");
});

test.describe("recipe to cart with the real Gemini", () => {
  test.describe.configure({ retries: 2 }); // the model is sometimes busy

  test("one dish, end to end", async ({ page }, info) => {
    test.skip(!process.env.BASE_URL || info.project.name !== "laptop", "one real call, on the live site");
    const who = await shopper();
    await logIn(page, who.email, who.password);
    await page.goto("/recipe");
    await page.getByLabel("Dish name").fill("paneer butter masala");
    await page.getByRole("button", { name: "Find ingredients" }).click();
    await expect(page.getByRole("heading", { name: "In our store" })).toBeVisible({ timeout: 30_000 });
    await expect(page.getByRole("listitem").filter({ hasText: "Paneer" }).first()).toBeVisible();
    await page.getByRole("button", { name: /^Add \d+ items? ·/ }).click();
    await expect(shown(page, "Added to your basket.")).toBeVisible();
    const cart = await service.from("cart_items").select("product_id").eq("user_id", who.id);
    expect(cart.data!.length).toBeGreaterThan(0);
  });
});
