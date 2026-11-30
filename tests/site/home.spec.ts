import { test, expect } from "@playwright/test";

test.describe("Home page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("renders the hero heading and CTAs", async ({ page }) => {
    await expect(
      page.getByRole("heading", { name: /commercial pool expertise/i, level: 1 }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: /view products/i })).toBeVisible();
    // Renamed from "Request a Proposal" in Nov 2026; the closing CTA was removed,
    // so the hero is the only one left.
    await expect(page.getByRole("link", { name: /request a quote/i })).toBeVisible();
  });

  test("hero search bar takes the user to /products with a query", async ({ page }) => {
    const search = page.getByRole("searchbox", { name: /search products/i });
    await search.fill("dolphin");
    await page.getByRole("button", { name: /search/i }).click();
    await expect(page).toHaveURL(/\/products\?q=dolphin/);
    await expect(page.getByRole("heading", { name: /commercial products/i })).toBeVisible();
  });

  test("brand strip shows the suppliers heading and 6 logos", async ({ page }) => {
    await expect(
      page.getByRole("heading", { name: /suppliers of the world/i }),
    ).toBeVisible();
    // Scoped to the brand strip: "Lovibond" also matches a featured product
    // image further down the page, which trips strict mode.
    const strip = page.getByRole("heading", { name: /suppliers of the world/i }).locator("..");
    const brandNames = ["ANTI Wave", "Empex Water Toys", "Lovibond", "Maytronics", "Para Mobility", "SR Smith"];
    for (const name of brandNames) {
      await expect(strip.getByRole("img", { name, exact: true })).toBeVisible();
    }
  });

  test("has a footer with the PoolStuff address", async ({ page }) => {
    await expect(page.getByText(/PoolStuff Limited/).first()).toBeVisible();
    await expect(page.getByText(/40 Andromeda Crescent/)).toBeVisible();
  });
});
