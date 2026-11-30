import { test, expect } from "@playwright/test";

// The contact specs scope to <main>, so the footer's phone numbers were never
// covered. They use the same PhoneLink component and must behave the same way.

test.describe("Footer on a desktop", () => {
  test("phone numbers are plain text, not callable links", async ({ page }) => {
    await page.goto("/");
    const footer = page.getByRole("contentinfo");
    await expect(footer.locator('a[href^="tel:"]')).toHaveCount(0);
    await expect(footer.getByText("09 274-7406")).toBeVisible();
    await expect(footer.getByText("027 501-2513")).toBeVisible();
  });
});

test.describe("Footer on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test("phone numbers become tel: links", async ({ page }) => {
    await page.goto("/");
    const touchPrimary = await page.evaluate(
      () => window.matchMedia("(hover: none) and (pointer: coarse)").matches,
    );
    expect(touchPrimary, "phone emulation should report a touch-primary pointer").toBe(true);

    const footer = page.getByRole("contentinfo");
    await expect(footer.getByRole("link", { name: /09 274-7406/ })).toHaveAttribute(
      "href",
      "tel:+6492747406",
    );
    await expect(footer.getByRole("link", { name: /027 501-2513/ })).toHaveAttribute(
      "href",
      "tel:+64275012513",
    );
  });
});
