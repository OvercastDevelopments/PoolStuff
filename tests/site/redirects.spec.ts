import { test, expect } from "@playwright/test";

/**
 * The Joomla site (/ps/) and the older VirtueMart shop (/mycart/) are still
 * indexed by Google. These rules keep that traffic instead of 404ing it.
 */

const KNOWN_PAGES: Array<[string, string]> = [
  ["/ps/index.php/about-us", "/about"],
  ["/ps/index.php/contact-us", "/contact"],
  ["/ps/index.php/services", "/services"],
  ["/ps/index.php/e-catalogues", "/products"],
  ["/ps/index.php/our-products", "/products"],
  ["/commitment.php", "/about"],
];

const CATCH_ALLS: Array<[string, string]> = [
  // Old product and category pages land on the catalog, not the home page.
  ["/ps/index.php/our-products/accessibility/hoists", "/products"],
  ["/mycart/index.php", "/products"],
  // Anything else under the old site goes home.
  ["/ps/index.php/something-we-never-listed", "/"],
  ["/ps/index.php", "/"],
  ["/ps/anything", "/"],
  ["/ps", "/"],
  ["/index.php", "/"],
];

test.describe("Legacy URL redirects", () => {
  for (const [from, to] of [...KNOWN_PAGES, ...CATCH_ALLS]) {
    test(`${from} -> ${to}`, async ({ request }) => {
      const res = await request.get(from, { maxRedirects: 0 });
      // 308 is what Next issues for permanent: true; Google treats it as a 301.
      expect(res.status(), `${from} should redirect permanently`).toBe(308);
      expect(new URL(res.headers()["location"], "http://x").pathname).toBe(to);
    });
  }

  test("a redirect actually lands on a real page, not another 404", async ({ page }) => {
    const res = await page.goto("/ps/index.php/about-us");
    expect(res?.status()).toBe(200);
    await expect(page).toHaveURL(/\/about$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("current pages are not shadowed by the catch-alls", async ({ request }) => {
    for (const path of ["/", "/about", "/contact", "/services", "/products", "/new-products"]) {
      const res = await request.get(path, { maxRedirects: 0 });
      expect(res.status(), `${path} should render, not redirect`).toBe(200);
    }
  });
});
