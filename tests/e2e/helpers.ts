import { expect, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";

/** Full access, used only to remove what a test created. */
export const service = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

export function newAccount() {
  return { name: "Test Shopper", email: `e2e-${randomUUID()}@example.com`, password: randomUUID() };
}

export async function deleteAccount(email: string) {
  const { data } = await service.auth.admin.listUsers({ perPage: 1000 });
  const user = data.users.find((u) => u.email === email);
  if (user) await service.auth.admin.deleteUser(user.id);
}

export async function fill(page: Page, fields: Record<string, string>) {
  for (const [label, value] of Object.entries(fields)) await page.getByLabel(label, { exact: true }).filter({ visible: true }).fill(value);
}

export async function logIn(page: Page, email: string, password: string) {
  await page.goto("/login");
  await fill(page, { Email: email, Password: password });
  await page.getByRole("main").getByRole("button", { name: "Log in" }).click();
  await expect(page).not.toHaveURL(/\/login/);
}

/** On a phone the header links sit inside the menu. */
export async function openMenu(page: Page) {
  // Checked by width: the header streams in, so the button may not exist yet.
  if ((page.viewportSize()?.width ?? 0) < 768) await page.getByRole("button", { name: "Open menu" }).click();
}
