import { expect, test } from "@playwright/test";
import { deleteAccount, fill, logIn, newAccount, openMenu } from "./helpers";

const account = newAccount();
test.afterAll(() => deleteAccount(account.email));

test.describe.serial("accounts", () => {
  test("sign up, stay logged in after a refresh, log out and back in", async ({ page }) => {
    await page.goto("/signup");
    await fill(page, { Name: account.name, Email: account.email, Password: account.password });
    await page.getByRole("main").getByRole("button", { name: "Sign up" }).click();
    await expect(page).toHaveURL("/");

    await page.reload();
    await openMenu(page);
    await page.getByRole("button", { name: "Log out" }).click();
    await openMenu(page);
    await expect(page.getByRole("link", { name: "Sign up" })).toBeVisible();

    await logIn(page, account.email, account.password);
    await openMenu(page);
    await expect(page.getByRole("button", { name: "Log out" })).toBeVisible();
  });

  test("errors are explained and typed values are kept", async ({ page }) => {
    await page.goto("/signup");
    await page.getByRole("main").getByRole("button", { name: "Sign up" }).click();
    await expect(page.getByText("Enter your name.")).toBeVisible();

    await fill(page, { Name: account.name, Email: account.email, Password: account.password });
    await page.getByRole("main").getByRole("button", { name: "Sign up" }).click();
    await expect(page.getByText("An account with this email already exists.")).toBeVisible();
    await expect(page.getByLabel("Email", { exact: true })).toHaveValue(account.email);

    await page.goto("/login");
    await fill(page, { Email: account.email, Password: "wrong-password" });
    await page.getByRole("main").getByRole("button", { name: "Log in" }).click();
    await expect(page.getByText("Email or password is incorrect.")).toBeVisible();
  });

  test("private pages ask for a login, and only same-site paths are followed", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login\?next=%2Fadmin$/);

    await page.goto("/login?next=https://example.org");
    await fill(page, { Email: account.email, Password: account.password });
    await page.getByRole("main").getByRole("button", { name: "Log in" }).click();
    await expect(page).toHaveURL("/");

    await page.goto("/admin");
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  });
});
