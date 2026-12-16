import { expect, test, type Page } from "@playwright/test";
import { deleteAccount, logIn, newAccount, service } from "./helpers";

// Next.js keeps the previous page hidden in the document, so only visible cards count.
const cards = (page: Page) => page.locator("main ul li [data-slot=card]").filter({ visible: true });

test("home, categories, load more, search and the no-result message", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Popular picks" })).toBeVisible();
  await expect(cards(page)).toHaveCount(4);

  await page.getByRole("link", { name: "See all products" }).click();
  await expect(cards(page)).toHaveCount(12);
  await page.getByRole("link", { name: "Load more" }).click();
  await expect(cards(page)).toHaveCount(24);

  await page.getByRole("navigation", { name: "Categories" }).getByRole("link", { name: "Dairy" }).click();
  await expect(page).toHaveURL(/category=dairy/);
  await expect(page.getByRole("status").filter({ hasText: "products" })).toHaveText("7 products");

  const search = page.getByRole("searchbox", { name: "Search groceries" });
  await search.fill("bread");
  await search.press("Enter");
  await expect(page).toHaveURL(/q=bread/);
  await expect(page.getByRole("link", { name: "Brown Bread", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Brown Bread is out of stock" })).toBeDisabled();

  await search.fill("dragon");
  await search.press("Enter");
  await expect(page.getByText('No products match "dragon".')).toBeVisible();
  await page.getByRole("link", { name: "Clear search and filter" }).click();
  await expect(cards(page)).toHaveCount(12);
});

test("product page, and a visitor who adds is asked to log in", async ({ page }) => {
  await page.goto("/products?category=dairy");
  await cards(page).first().getByRole("link").first().click();
  await expect(page).toHaveURL(/\/products\/\d+$/);
  const path = new URL(page.url()).pathname;
  await expect(page.getByRole("article").getByText("In stock")).toBeVisible();
  await page.getByRole("link", { name: /^Add .* to cart$/ }).click();
  await expect(page).toHaveURL(`/login?next=${path}`);

  await page.goto("/products/999999999");
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await page.goto("/products/abc");
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});

test("a shopper adds to the cart and the header counts it", async ({ page }) => {
  const account = newAccount();
  const created = await service.auth.admin.createUser({ ...account, email_confirm: true, user_metadata: { name: account.name } });
  expect(created.error).toBeNull();
  try {
    await logIn(page, account.email, account.password);
    await page.goto("/products?category=dairy");
    const add = cards(page).first().getByRole("button", { name: /^Add .* to cart$/ });
    await add.click();
    await expect(page.locator("header").getByText("Cart (1)").filter({ visible: true })).toBeVisible();
    await add.click();
    await expect(page.locator("header").getByText("Cart (2)").filter({ visible: true })).toBeVisible();
    await expect(add).toContainText("2 in cart");

    const rows = await service.from("cart_items").select("quantity").eq("user_id", created.data.user!.id);
    expect(rows.data).toEqual([{ quantity: 2 }]);
  } finally {
    await deleteAccount(account.email);
  }
});

test("screenshots", async ({ page }, info) => {
  for (const [name, path] of [["home", "/"], ["products", "/products"], ["login", "/login"]]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    await page.screenshot({ path: `test-results/shots/${info.project.name}-${name}.png` });
  }
});
