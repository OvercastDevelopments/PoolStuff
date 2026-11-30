import { test, expect } from "@playwright/test";

test.describe("Security headers", () => {
  test("baseline headers are set on every page", async ({ request }) => {
    const res = await request.get("/");
    const h = res.headers();
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["x-frame-options"]).toBe("DENY");
    expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(h["permissions-policy"]).toContain("camera=()");
    // Report-Only until an enforcing policy has been checked page by page.
    expect(h["content-security-policy-report-only"]).toContain("frame-ancestors 'none'");
  });
});

test.describe("robots.txt", () => {
  test("allows the site, disallows the admin, and points at the sitemap", async ({ request }) => {
    const body = await (await request.get("/robots.txt")).text();
    expect(body).toContain("Allow: /");
    expect(body).toContain("Disallow: /admin");
    expect(body).toContain("Sitemap: https://poolstuff.co.nz/sitemap.xml");
  });
});

test.describe("sitemap.xml", () => {
  test("lists the static pages, every category and every product", async ({ request }) => {
    const body = await (await request.get("/sitemap.xml")).text();
    const locs = [...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

    for (const page of ["", "/products", "/new-products", "/services", "/about", "/contact"]) {
      expect(locs).toContain(`https://poolstuff.co.nz${page}`);
    }
    // 6 static + 12 categories + the catalog. Guards against the query silently
    // returning nothing and the sitemap degrading to static pages only.
    expect(locs.filter((u) => u.includes("/product/")).length).toBeGreaterThan(100);
    expect(locs.filter((u) => u.includes("/products/")).length).toBeGreaterThan(5);
    expect(new Set(locs).size).toBe(locs.length); // no duplicates
  });
});

test.describe("Social and canonical metadata", () => {
  test("home page carries Open Graph, Twitter and a canonical URL", async ({ page }) => {
    await page.goto("/");
    const content = (sel: string) => page.locator(sel).first().getAttribute("content");

    expect(await content('meta[property="og:title"]')).toContain("PoolStuff");
    expect(await content('meta[property="og:image"]')).toMatch(/^https:\/\/poolstuff\.co\.nz\//);
    expect(await content('meta[property="og:site_name"]')).toBe("PoolStuff");
    expect(await content('meta[property="og:locale"]')).toBe("en_NZ");
    expect(await content('meta[name="twitter:card"]')).toBe("summary_large_image");
    // Next emits the root canonical without a trailing slash.
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://poolstuff.co.nz",
    );
  });

  test("each page gets its own canonical URL", async ({ page }) => {
    for (const path of ["/about", "/services", "/contact", "/products"]) {
      await page.goto(path);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        `https://poolstuff.co.nz${path}`,
      );
    }
  });

  test("the admin login is not indexable", async ({ page }) => {
    await page.goto("/admin/login");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });
});
