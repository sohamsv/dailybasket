import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { deleteAccount, fill, logIn, newAccount, service } from "./helpers";

const name = `E2E product ${randomUUID().slice(0, 8)}`;
const png = {
  name: "picture.png",
  mimeType: "image/png",
  buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGD4DwABBAEAX+XcrAAAAABJRU5ErkJggg==", "base64"),
};

// Removes the test product and its image, even if a step failed.
test.afterAll(async () => {
  const { data } = await service.from("products").select("id, image").like("name", `${name}%`);
  for (const product of data ?? []) {
    await service.from("cart_items").delete().eq("product_id", product.id);
    await service.from("products").delete().eq("id", product.id);
    if (product.image) await service.storage.from("product-images").remove([product.image]);
  }
});

test("admin adds a product, edits it and hides it", async ({ page }) => {
  await logIn(page, process.env.SEED_ADMIN_EMAIL!, process.env.SEED_ADMIN_PASSWORD!);
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await page.goto("/admin/products");

  await page.getByRole("link", { name: "Add product" }).click();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Choose an image.")).toBeVisible();

  await page.getByLabel("Product image").setInputFiles(png);
  await fill(page, { Name: name, "Unit (e.g. 1 kg)": "1 kg", "Price (Rs)": "120", Stock: "4" });
  await page.getByLabel("Category", { exact: true }).filter({ visible: true }).selectOption({ label: "Dairy" });
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Product saved")).toBeVisible();

  await page.goto(`/products?q=${encodeURIComponent(name)}`);
  await expect(page.getByRole("link", { name })).toBeVisible();
  await expect(page.getByText("Only 4 left")).toBeVisible();

  // Edit: the new price and image show on the store at once.
  const before = (await service.from("products").select("image").eq("name", name).single()).data!.image;
  await page.goto("/admin/products");
  await page.getByRole("link", { name: `Edit ${name}` }).click();
  await page.getByLabel("Product image").setInputFiles(png);
  await fill(page, { "Price (Rs)": "135" });
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Product saved")).toBeVisible();
  await page.goto(`/products?q=${encodeURIComponent(name)}`);
  await expect(page.getByText("Rs 135")).toBeVisible();

  const old = await service.storage.from("product-images").list("products", { search: before.split("/")[1] });
  expect(old.data, "the replaced image is removed").toHaveLength(0);

  // Hide it: it leaves the store, even for the admin.
  await page.goto("/admin/products");
  await page.getByRole("link", { name: `Edit ${name}` }).click();
  await page.getByLabel("Active (visible in store)").uncheck();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Product saved")).toBeVisible();
  await page.goto(`/products?q=${encodeURIComponent(name)}`);
  await expect(page.getByText(`No products match "${name}".`)).toBeVisible();
});

test("a shopper gets 'not found' on every admin page", async ({ page }) => {
  const account = newAccount();
  const created = await service.auth.admin.createUser({ ...account, email_confirm: true });
  expect(created.error).toBeNull();
  try {
    await logIn(page, account.email, account.password);
    for (const path of ["/admin", "/admin/products", "/admin/products/new", "/admin/products/1"]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
    }
  } finally {
    await deleteAccount(account.email);
  }
});
