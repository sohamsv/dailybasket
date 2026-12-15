import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { deleteAccount, fill, logIn, newAccount, service } from "./helpers";

const tag = randomUUID().slice(0, 8);
const productName = `E2E release ${tag}`;
const accounts: ReturnType<typeof newAccount>[] = [];
let productId: number;
let slot: number;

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

async function placeOrder(who: Shopper) {
  await addToCart(who, 2);
  const placed = await who.db.rpc("place_order", { p_address_line: "12 MG Road", p_city: "Pune", p_pincode: "411001", p_slot_id: slot, p_coupon_code: "", p_expected_total: 200 });
  expect(placed.error).toBeNull();
  const order = await service.from("orders").select("id, number").eq("id", placed.data).single();
  return order.data as { id: number; number: number };
}

const stock = async () => (await service.from("products").select("stock").eq("id", productId).single()).data!.stock;
const shown = (page: Page, text: string | RegExp) => page.getByText(text).filter({ visible: true });
const logInAdmin = (page: Page) => logIn(page, process.env.SEED_ADMIN_EMAIL!, process.env.SEED_ADMIN_PASSWORD!);

test.beforeAll(async () => {
  const category = (await service.from("categories").select("id").eq("slug", "dairy").single()).data!;
  const product = await service.from("products").insert({ category_id: category.id, name: productName, unit: "1 kg", price: 100, stock: 50 }).select("id").single();
  expect(product.error).toBeNull();
  productId = product.data!.id;
  const probe = await shopper();
  const slots = (await probe.db.rpc("get_slots")).data as { id: number }[];
  slot = slots[slots.length - 2].id; // tomorrow
});

test.afterAll(async () => {
  const users = (await service.auth.admin.listUsers({ perPage: 1000 })).data.users;
  for (const account of accounts) {
    const id = users.find((u) => u.email === account.email)?.id;
    if (id) await service.from("orders").delete().eq("user_id", id);
  }
  await service.from("cart_items").delete().eq("product_id", productId);
  for (const account of accounts) await deleteAccount(account.email);
  await service.from("products").delete().eq("id", productId);
});

test("the cart shows progress to the minimum order", async ({ page }) => {
  const who = await shopper();
  await addToCart(who, 1);
  await logIn(page, who.email, who.password);
  await page.goto("/cart");
  const bar = page.getByRole("progressbar", { name: "Progress to the Rs 199 minimum" });
  await expect(bar).toHaveJSProperty("value", 100);
  await page.getByRole("button", { name: `Increase quantity of ${productName}` }).click();
  await expect(bar).toHaveJSProperty("value", 199);
});

test("checkout with an empty cart is blocked, on the page and in the database", async ({ page }) => {
  const who = await shopper();
  const direct = await who.db.rpc("place_order", { p_address_line: "12 MG Road", p_city: "Pune", p_pincode: "411001", p_slot_id: slot, p_coupon_code: "", p_expected_total: 0 });
  expect(direct.error?.message).toBe("CART_EMPTY");
  await logIn(page, who.email, who.password);
  await page.goto("/checkout");
  await expect(page).toHaveURL("/cart");
  await expect(shown(page, "Your basket is empty.")).toBeVisible();
});

test("the admin moves an order on, the shopper sees it, and a stale button is refused", async ({ page }) => {
  const who = await shopper();
  const order = await placeOrder(who);
  await logInAdmin(page);
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await expect(shown(page, "Orders today")).toBeVisible();
  await expect(page.getByRole("region", { name: "Today's slots" }).getByRole("listitem")).toHaveCount(6);

  await page.goto("/admin/orders?date=tomorrow");
  await page.getByRole("button", { name: `Mark packed: order ${order.number}` }).click();
  await expect(page.getByRole("button", { name: `Mark out for delivery: order ${order.number}` })).toBeVisible();

  // Someone else moves it on before this page is refreshed.
  await service.from("orders").update({ status: "out_for_delivery" }).eq("id", order.id);
  await page.getByRole("button", { name: `Mark out for delivery: order ${order.number}` }).click();
  await expect(shown(page, "This order was updated. The list has been refreshed.")).toBeVisible();
  await expect(page.getByRole("button", { name: `Mark delivered: order ${order.number}` })).toBeVisible();

  await page.context().clearCookies();
  await logIn(page, who.email, who.password);
  await page.goto(`/orders/${order.id}`);
  await expect(page.locator('[aria-current="step"]').filter({ visible: true })).toContainText("Out for delivery");
  await expect(page.getByRole("button", { name: "Cancel order" })).toHaveCount(0);
});

test("cancelling an order returns the stock and the slot place", async ({ page }) => {
  const who = await shopper();
  const booked = async () => ((await who.db.rpc("get_slots")).data as { id: number; booked: number }[]).find((s) => s.id === slot)!.booked;
  const [stockBefore, bookedBefore] = [await stock(), await booked()];
  const order = await placeOrder(who);
  expect(await stock()).toBe(stockBefore - 2);
  expect(await booked()).toBe(bookedBefore + 1);

  await logIn(page, who.email, who.password);
  await page.goto(`/orders/${order.id}`);
  await page.getByRole("button", { name: "Cancel order" }).click();
  await page.getByRole("button", { name: "Keep order" }).click();
  await page.getByRole("button", { name: "Cancel order" }).click();
  await page.getByRole("button", { name: "Cancel it" }).click();
  await expect(shown(page, "Cancelled")).toBeVisible();
  await expect(page.getByRole("button", { name: "Cancel order" })).toHaveCount(0);
  expect(await stock()).toBe(stockBefore);
  expect(await booked()).toBe(bookedBefore);
});

test("a pasted shopping list is matched and added to the cart", async ({ page }) => {
  const who = await shopper();
  await logIn(page, who.email, who.password);
  await page.goto("/recipe");
  await page.getByRole("button", { name: "Shopping list" }).click();
  await page.getByLabel("Shopping list, one item on each line").fill(`2 ${productName.replace(tag, "")}${tag}\nunicorn steaks`);
  await page.getByRole("button", { name: "Find items" }).click();
  await expect(shown(page, "unicorn steaks")).toBeVisible();
  await page.getByRole("button", { name: /^Add 1 item ·/ }).click();
  await expect(shown(page, "Added to your basket.")).toBeVisible();
  const cart = await service.from("cart_items").select("product_id").eq("user_id", who.id);
  expect(cart.data!.map((row) => row.product_id)).toContain(productId);
});

test("an address is saved once and can be picked again", async ({ page }) => {
  const who = await shopper();
  await logIn(page, who.email, who.password);
  for (const round of [1, 2]) {
    await addToCart(who, 2);
    await page.goto("/checkout");
    if (round === 1) await fill(page, { "Address line": "7 Lake View", City: "Pune", Pincode: "411045" });
    else {
      await page.getByRole("radio", { name: "7 Lake View, Pune 411045" }).check();
      await expect(page.getByLabel("Address line")).toHaveValue("7 Lake View");
    }
    await page.getByRole("button", { name: "Tomorrow" }).click();
    await page.locator('input[name="slot"]:enabled').first().check();
    await page.getByRole("button", { name: "Pay Rs 200" }).click();
    await expect(page).toHaveURL(/\/orders\/\d+\?placed=1/);
  }
  const saved = await service.from("addresses").select("id").eq("user_id", who.id);
  expect(saved.data).toHaveLength(1);
});

// WCAG 2.2 AA rules that a tool can check, including contrast and labels, and no sideways scrolling.
async function check(page: Page, path: string, name: string) {
  await page.goto(path);
  await expect(page.locator("h1").filter({ visible: true }).first()).toBeVisible();
  await expect(page.locator('[data-slot="skeleton"]').filter({ visible: true })).toHaveCount(0);
  const found = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect.soft(found.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`), path).toEqual([]);
  expect.soft(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${path} scrolls sideways`).toBeLessThanOrEqual(0);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${test.info().project.name}-${name}.png`, fullPage: true });
}

test("every page passes the contrast, label and width checks", async ({ page }) => {
  test.setTimeout(180_000);
  const who = await shopper();
  const order = await placeOrder(who);
  await addToCart(who, 1);

  for (const [path, name] of [["/", "home"], ["/products", "products"], [`/products/${productId}`, "product"], ["/login", "login"], ["/signup", "signup"]]) await check(page, path, name);
  await logIn(page, who.email, who.password);
  for (const [path, name] of [["/cart", "cart"], ["/checkout", "checkout"], ["/orders", "orders"], [`/orders/${order.id}`, "order"], ["/recipe", "recipe"]]) await check(page, path, name);
  await page.context().clearCookies();
  await logInAdmin(page);
  for (const [path, name] of [
    ["/admin", "admin"],
    ["/admin/products", "admin-products"],
    ["/admin/products/new", "admin-new"],
    ["/admin/slots", "admin-slots"],
    ["/admin/orders?date=tomorrow", "admin-orders"],
  ])
    await check(page, path, name);
});

/** Moves with Tab only, as a keyboard user would. */
async function tabTo(page: Page, target: Locator) {
  await expect(target).toBeVisible();
  for (let i = 0; i < 120; i++) {
    if (await target.evaluate((element) => element === document.activeElement)) return;
    await page.keyboard.press("Tab");
  }
  throw new Error(`The keyboard never reached ${target}`);
}

test("sign up to order works with the keyboard alone", async ({ page }) => {
  const account = newAccount();
  accounts.push(account);
  const type = async (target: Locator, text: string) => {
    await tabTo(page, target);
    await page.keyboard.type(text);
  };
  const press = async (target: Locator, key = "Enter") => {
    await tabTo(page, target);
    await page.keyboard.press(key);
  };
  const field = (label: string) => page.getByLabel(label, { exact: true }).filter({ visible: true });

  await page.goto("/signup");
  await type(field("Name"), account.name);
  await type(field("Email"), account.email);
  await type(field("Password"), account.password);
  await press(page.getByRole("main").getByRole("button", { name: "Sign up" }));
  await expect(page).toHaveURL("/");

  await page.goto(`/products?q=${encodeURIComponent(productName)}`);
  await press(page.getByRole("button", { name: `Add ${productName} to cart` }));
  await expect(page.getByRole("link", { name: /^Cart, 1 items/ }).filter({ visible: true })).toBeVisible();
  await page.goto("/cart");
  await press(page.getByRole("button", { name: `Increase quantity of ${productName}` }));
  await expect(shown(page, "You can check out.")).toBeVisible();
  await press(page.getByRole("link", { name: "Checkout", exact: true }));

  await type(field("Address line"), "12 MG Road");
  await type(field("City"), "Pune");
  await type(field("Pincode"), "411001");
  await press(page.getByRole("button", { name: "Tomorrow" }));
  await press(page.locator('input[name="slot"]:enabled').first(), "Space");
  await press(page.getByRole("button", { name: "Pay Rs 200" }));
  await expect(page).toHaveURL(/\/orders\/\d+\?placed=1/);
});
