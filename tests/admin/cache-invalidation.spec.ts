import { test, expect } from "@playwright/test";
import { loginAsAdmin } from "../helpers/login";

/**
 * The catalog is served from a tagged cache (app/lib/catalog.ts). Every admin
 * write calls updateTag(CATALOG_TAG) so an edit shows on the public site
 * straight away rather than waiting out the cache window.
 *
 * Without this, a future admin action that forgets updateTag would break
 * Scott's edits silently — the admin would say "saved" and the site would not
 * change for an hour.
 */
const NAME = "ZZ Cache Invalidation Test";

test.describe("Admin writes invalidate the public catalog", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
  });

  test("a new product appears on /products without waiting for the cache", async ({ page }) => {
    // Warm the cache so a stale read would be visible.
    await page.goto("/products");
    const before = await page.locator('a[href^="/product/"]').count();
    expect(before).toBeGreaterThan(0);

    await page.goto("/admin/products/new");
    await page.getByLabel(/^name$/i).fill(NAME);
    await page.getByLabel(/^price$/i).fill("POA");
    await page.getByLabel(/blurb|description/i).first().fill("Temporary row from the test suite.");
    await page.getByRole("button", { name: /create|save/i }).first().click();
    await page.waitForURL(/\/admin\/products/);

    await page.goto("/products");
    await expect(
      page.locator('a[href^="/product/"]').filter({ hasText: NAME }),
      "the new product should be visible immediately after saving",
    ).toHaveCount(1);
  });

  test.afterEach(async ({ page }) => {
    // Always clean up, even if the assertion above failed partway.
    await page.goto("/admin/products?q=ZZ+Cache");
    const row = page.getByRole("row").filter({ hasText: NAME });
    while ((await row.count()) > 0) {
      page.once("dialog", (d) => d.accept());
      await row.first().getByRole("button", { name: /delete/i }).click();
      await page.waitForTimeout(500);
      await page.goto("/admin/products?q=ZZ+Cache");
    }
  });
});
