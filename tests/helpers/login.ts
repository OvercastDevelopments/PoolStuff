import type { Page } from "@playwright/test";
import { resetAdmin } from "./reset-admin";

export async function loginAsAdmin(page: Page) {
  // Puts the admin user into a known state first. Guarded against production —
  // see reset-admin.ts.
  await resetAdmin();
  await page.goto("/admin/login");
  await page.getByLabel(/username/i).fill("admin");
  await page.getByLabel(/password/i).fill("password");
  await page.getByRole("button", { name: /sign in/i }).click();
  await page.waitForURL(/\/admin\/?$/);
}
