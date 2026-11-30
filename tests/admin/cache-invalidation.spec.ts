import { test, expect } from "@playwright/test";
import { loginAsAdmin } from "../helpers/login";

/**
 * The public catalog is served from a tagged cache (app/lib/catalog.ts), and
 * every admin write calls updateTag(CATALOG_TAG) so an edit shows on the site
 * straight away instead of waiting out the cache window.
 *
 * Without this test, an admin action that forgets updateTag would break
 * Scott's edits invisibly: the admin would say "Created." and the public site
 * would not change for up to an hour.
 */
const NAME = `ZZ Cache Invalidation ${Date.now()}`;

test.describe("Admin writes invalidate the public catalog", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
  });

  test("a new product shows on /products immediately after saving", async ({ page }) => {
    // Warm the cache first, so a stale read would actually be observable.
    await page.goto("/products");
    const before = await page.locator('a[href^="/product/"]').count();
    expect(before).toBeGreaterThan(0);

    await page.goto("/admin/products/new");
    await page.getByLabel(/^Name$/).fill(NAME);
    await page.getByLabel(/^Blurb$/).fill("Temporary row from the cache-invalidation test.");
    await page.getByLabel(/^Price$/).fill("POA");
    await page.getByRole("button", { name: /create product/i }).click();
    await expect(page).toHaveURL(/\/admin\/products/);
    await expect(page.getByText(/^created\.?$/i)).toBeVisible();

    await page.goto("/products");
    await expect(
      page.locator('a[href^="/product/"]').filter({ hasText: NAME }),
      "the new product should appear without waiting for the cache to expire",
    ).toHaveCount(1);
  });

  test.afterEach(async ({ page }) => {
    // Clean up even if the assertion above failed partway through.
    await page.goto("/admin/products");
    const row = page.getByRole("row", { name: new RegExp(NAME, "i") });
    if ((await row.count()) > 0) {
      await row.first().getByRole("button", { name: /^delete$/i }).click();
      await expect(page.getByText(/^deleted\.?$/i)).toBeVisible();
    }
  });
});
