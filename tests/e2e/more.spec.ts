import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { deleteAccount, logIn, newAccount, service } from "./helpers";

// Phase 6: sort and filters, wishlist, reviews, order timeline and invoice, usual items,
// admin sales and restock, and dark mode.
const tag = randomUUID().slice(0, 8);
const productName = `E2E more ${tag}`;
const lowName = `E2E low ${tag}`;
const accounts: ReturnType<typeof newAccount>[] = [];
let productId: number;
let lowId: number;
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

async function placeOrder(who: Shopper) {
  expect((await who.db.from("cart_items").insert({ user_id: who.id, product_id: productId, quantity: 2 })).error).toBeNull();
  const placed = await who.db.rpc("place_order", { p_address_line: "12 MG Road", p_city: "Pune", p_pincode: "411001", p_slot_id: slot, p_coupon_code: "", p_expected_total: 200 });
  expect(placed.error).toBeNull();
  return placed.data as number;
}

const setStatus = async (orderId: number, status: string) => expect((await service.from("orders").update({ status }).eq("id", orderId)).error).toBeNull();
const logInAdmin = (page: Page) => logIn(page, process.env.SEED_ADMIN_EMAIL!, process.env.SEED_ADMIN_PASSWORD!);
const visible = (page: Page, role: Parameters<Page["getByRole"]>[0], name: string | RegExp) => page.getByRole(role, { name }).filter({ visible: true });

test.beforeAll(async () => {
  const category = (await service.from("categories").select("id").eq("slug", "dairy").single()).data!;
  const made = await service
    .from("products")
    .insert([
      { category_id: category.id, name: productName, unit: "1 kg", price: 100, stock: 50 },
      { category_id: category.id, name: lowName, unit: "1 kg", price: 90, stock: 2 },
    ])
    .select("id, name");
  expect(made.error).toBeNull();
  productId = made.data!.find((p) => p.name === productName)!.id;
  lowId = made.data!.find((p) => p.name === lowName)!.id;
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
  await service.from("cart_items").delete().in("product_id", [productId, lowId]);
  for (const account of accounts) await deleteAccount(account.email);
  await service.from("products").delete().in("id", [productId, lowId]);
});

test("products can be sorted and filtered, and the choice stays in the address", async ({ page }) => {
  const prices = async () => {
    await expect(page.locator("main ul li .font-extrabold").first()).toBeVisible();
    return (await page.locator("main ul li .font-extrabold").allInnerTexts()).map((t) => Number(t.replace(/\D/g, "")));
  };

  await page.goto("/products?sort=price-asc");
  const up = await prices();
  expect(up.length).toBeGreaterThan(5);
  expect(up).toEqual([...up].sort((a, b) => a - b));

  await page.goto("/products?sort=price-desc");
  const down = await prices();
  expect(down).toEqual([...down].sort((a, b) => b - a));

  // The form fills the address, and Load more keeps it.
  await page.goto("/products");
  await page.getByLabel("Sort by").selectOption("price-asc");
  await page.getByLabel("Min price (Rs)").fill("100");
  await page.getByLabel("Max price (Rs)").fill("200");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page).toHaveURL(/sort=price-asc/);
  const within = await prices();
  expect(within.length).toBeGreaterThan(0);
  expect(within.every((price) => price >= 100 && price <= 200)).toBe(true);

  // "In stock only" hides the out-of-stock Brown Bread.
  await page.goto("/products?q=Brown+Bread");
  await expect(page.getByRole("link", { name: "Brown Bread", exact: true })).toBeVisible();
  await page.goto("/products?q=Brown+Bread&stock=1");
  await expect(page.getByText("No products match")).toBeVisible();
  await page.getByRole("link", { name: "Reset" }).click();
  await expect(page).not.toHaveURL(/stock=1/);

  // A bad link still shows the list.
  await page.goto("/products?sort=nonsense&min=abc");
  expect((await prices()).length).toBeGreaterThan(5);
});

test("a saved product stays saved, shows on the Saved page and can be removed", async ({ page }) => {
  await page.goto(`/products/${productId}`);
  await expect(page.getByRole("link", { name: `Save for later: ${productName}` })).toHaveAttribute("href", /\/login/);

  const who = await shopper();
  await logIn(page, who.email, who.password);
  await page.goto(`/products/${productId}`);
  const heart = page.getByRole("button", { name: `Save for later: ${productName}` });
  await expect(heart).toHaveAttribute("aria-pressed", "false");
  await heart.click();
  await expect(heart).toHaveAttribute("aria-pressed", "true");
  await expect.poll(async () => (await service.from("wishlist_items").select("product_id").eq("user_id", who.id)).data?.length).toBe(1);

  await page.reload();
  await expect(page.getByRole("button", { name: `Save for later: ${productName}` })).toHaveAttribute("aria-pressed", "true");

  await page.goto("/wishlist");
  await expect(page.getByRole("link", { name: productName, exact: true })).toBeVisible();
  await page.getByRole("button", { name: `Save for later: ${productName}` }).click();
  await expect.poll(async () => (await service.from("wishlist_items").select("product_id").eq("user_id", who.id)).data?.length).toBe(0);
  await page.reload();
  await expect(page.getByText("Nothing saved yet")).toBeVisible();

  // Someone else's list is not readable.
  const other = await shopper();
  expect((await other.db.from("wishlist_items").insert({ user_id: who.id, product_id: productId })).error).not.toBeNull();
});

test("reviews open after delivery, show stars on the card, and cannot be faked", async ({ page }) => {
  const who = await shopper();
  const orderId = await placeOrder(who);
  const stranger = await shopper();

  // Not delivered yet: the database refuses, and the page says why.
  expect((await who.db.rpc("submit_review", { p_product: productId, p_rating: 5, p_body: "early" })).error?.message).toBe("CANNOT_REVIEW");
  await logIn(page, who.email, who.password);
  await page.goto(`/products/${productId}`);
  await expect(page.getByText("once an order with it has been delivered")).toBeVisible();
  await expect(page.getByRole("button", { name: "Post review" })).toHaveCount(0);

  await setStatus(orderId, "delivered");
  await page.reload();
  await page.getByLabel("5 stars").check();
  await page.getByLabel("Your note (optional)").fill("Fresh and on time");
  await page.getByRole("button", { name: "Post review" }).click();
  await expect(page.getByText("Fresh and on time")).toBeVisible();
  await expect(page.getByRole("img", { name: "Rated 5 out of 5 from 1 review" }).first()).toBeVisible();

  // Sending again replaces the review; it does not add a second.
  await page.getByLabel("3 stars").check();
  await page.getByRole("button", { name: "Post review" }).click();
  await expect(page.getByRole("img", { name: "Rated 3 out of 5 from 1 review" }).first()).toBeVisible();
  expect((await service.from("reviews").select("id").eq("product_id", productId)).data).toHaveLength(1);

  // The card shows the stars, and a visitor sees a first name only.
  await page.goto(`/products?q=${encodeURIComponent(productName)}`);
  await expect(page.getByRole("img", { name: "Rated 3 out of 5 from 1 review" })).toBeVisible();
  const visitor = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false } });
  const seen = (await visitor.rpc("get_reviews", { p_product: productId })).data as Record<string, unknown>[];
  expect(seen).toHaveLength(1);
  expect(Object.keys(seen[0]).sort()).toEqual(["body", "created_at", "mine", "name", "rating"]);
  expect(seen[0].name).toBe("Test");

  // Another shopper cannot review it, write the table, or rate out of range.
  expect((await stranger.db.rpc("submit_review", { p_product: productId, p_rating: 5, p_body: "no" })).error?.message).toBe("CANNOT_REVIEW");
  expect((await stranger.db.from("reviews").insert({ user_id: stranger.id, product_id: productId, rating: 5 })).error).not.toBeNull();
  expect((await who.db.rpc("submit_review", { p_product: productId, p_rating: 9, p_body: "" })).error?.message).toBe("REVIEW_INVALID");
});

test("the order page times each step, and the invoice opens for the owner only", async ({ page }) => {
  const who = await shopper();
  const orderId = await placeOrder(who);
  await setStatus(orderId, "packed");

  await logIn(page, who.email, who.password);
  await page.goto(`/orders/${orderId}`);
  const steps = page.getByRole("list", { name: "Order status" });
  await expect(steps.getByRole("listitem").filter({ hasText: "Placed" })).toContainText(/\d{1,2}:\d{2}/);
  await expect(steps.getByRole("listitem").filter({ hasText: "Packed" })).toContainText(/\d{1,2}:\d{2}/);
  await expect(steps.getByRole("listitem").filter({ hasText: "Delivered" })).not.toContainText(/\d{1,2}:\d{2}/);

  await page.getByRole("link", { name: "Invoice" }).click();
  await expect(page).toHaveURL(new RegExp(`/orders/${orderId}/invoice`));
  await expect(page.getByRole("heading", { name: /Order #\d+/ })).toBeVisible();
  await expect(page.getByRole("cell", { name: new RegExp(productName) })).toBeVisible();
  await expect(page.getByRole("button", { name: "Print invoice" })).toBeVisible();
  await expect(page.getByText("Rs 200").first()).toBeVisible();

  // Another shopper sees "not found", and so does a visitor's redirect to log in.
  const other = await shopper();
  await page.context().clearCookies();
  await logIn(page, other.email, other.password);
  await page.goto(`/orders/${orderId}/invoice`);
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();

  // The events are written by the database, and a shopper cannot add one.
  expect((await who.db.from("order_events").insert({ order_id: orderId, status: "delivered" })).error).not.toBeNull();
  const events = (await who.db.from("order_events").select("status").eq("order_id", orderId)).data!.map((e) => e.status);
  expect(events).toEqual(["placed", "packed"]);
});

test("the home page lists usual items after an order", async ({ page }) => {
  const who = await shopper();
  await logIn(page, who.email, who.password);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Your usual items" })).toHaveCount(0);

  await placeOrder(who);
  await page.goto("/");
  const usual = page.getByRole("region", { name: "Your usual items" });
  await expect(usual.getByRole("link", { name: productName, exact: true })).toBeVisible();
  await expect(usual.getByRole("button", { name: `Add ${productName} to cart` })).toBeVisible();
});

test("the admin sees sales and top products, and restocks a low item", async ({ page }) => {
  await logInAdmin(page);
  await page.goto("/admin");
  await expect(page.getByRole("figure").filter({ hasText: "Sales, last 7 days" })).toBeVisible();
  await expect(page.getByRole("table", { name: "Sales and orders for each day" })).toHaveCount(1);
  await expect(page.getByRole("region", { name: "Top products" })).toBeVisible();
  await expect(page.getByText("Low stock", { exact: true }).first()).toBeVisible();

  const low = page.getByRole("region", { name: "Low stock" });
  const row = low.getByRole("listitem").filter({ hasText: lowName });
  await expect(row).toBeVisible();
  await low.getByLabel(`New stock for ${lowName}`).fill("40");
  await low.getByRole("button", { name: `Restock ${lowName}` }).click();
  await expect(row).toHaveCount(0);
  expect((await service.from("products").select("stock").eq("id", lowId).single()).data!.stock).toBe(40);

  // A bad number is refused and nothing changes.
  await service.from("products").update({ stock: 1 }).eq("id", lowId);
  await page.reload();
  await low.getByLabel(`New stock for ${lowName}`).fill("-3");
  await low.getByRole("button", { name: `Restock ${lowName}` }).click();
  await expect(low.getByText("Enter a whole number of 0 or more.")).toBeVisible();
  expect((await service.from("products").select("stock").eq("id", lowId).single()).data!.stock).toBe(1);

  // Sales figures are for admins only.
  const who = await shopper();
  expect((await who.db.rpc("admin_sales", { p_days: 7 })).error).not.toBeNull();
});

// WCAG 2.2 AA checks in both colour schemes on the pages this phase added or changed.
async function checkPage(page: Page, path: string, label: string) {
  await page.goto(path);
  await expect(page.locator("h1").filter({ visible: true }).first()).toBeVisible();
  await expect(page.locator('[data-slot="skeleton"]').filter({ visible: true })).toHaveCount(0);
  const found = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect.soft(found.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`), label).toEqual([]);
  expect.soft(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${label} scrolls sideways`).toBeLessThanOrEqual(0);
}

test("dark mode toggles, is remembered, and every page passes the checks in both modes", async ({ page }) => {
  test.setTimeout(240_000);
  const who = await shopper();
  const orderId = await placeOrder(who);

  await page.goto("/");
  const toggle = visible(page, "button", "Dark mode");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await toggle.click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
  expect(await page.evaluate(() => localStorage.getItem("theme"))).toBe("dark");
  await visible(page, "button", "Dark mode").click();
  await expect(page.locator("html")).not.toHaveClass(/dark/);
  expect(await page.evaluate(() => localStorage.getItem("theme"))).toBe("light");

  await logIn(page, who.email, who.password);
  await service.from("cart_items").insert({ user_id: who.id, product_id: lowId, quantity: 1 });
  const pages: [string, string][] = [
    ["/", "home"],
    ["/products", "products"],
    [`/products/${productId}`, "product"],
    ["/cart", "cart"],
    ["/checkout", "checkout"],
    ["/wishlist", "wishlist"],
    [`/orders/${orderId}`, "order"],
    [`/orders/${orderId}/invoice`, "invoice"],
  ];
  for (const scheme of ["light", "dark"]) {
    await page.evaluate((value) => localStorage.setItem("theme", value), scheme);
    for (const [path, name] of pages) await checkPage(page, path, `${scheme} ${name}`);
  }

  await page.context().clearCookies();
  await logInAdmin(page);
  for (const scheme of ["light", "dark"]) {
    await page.evaluate((value) => localStorage.setItem("theme", value), scheme);
    await checkPage(page, "/admin", `${scheme} admin`);
    await checkPage(page, "/admin/orders?date=tomorrow", `${scheme} admin orders`);
  }
});
