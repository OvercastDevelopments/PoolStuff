import { test, expect } from "@playwright/test";

test.describe("Contact page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/contact");
  });

  test("shows the PoolStuff Limited NZ address block", async ({ page }) => {
    await expect(page.getByRole("heading", { name: /contact us/i, level: 1 })).toBeVisible();
    // Scope to main because the footer also lists PoolStuff Limited + the address
    const main = page.getByRole("main");
    await expect(main.getByText(/PoolStuff Limited/).first()).toBeVisible();
    await expect(main.getByText(/Unit 17, 40 Andromeda Crescent/)).toBeVisible();
    await expect(main.getByText(/PO Box 64-354/)).toBeVisible();
  });

  test("emails open with the enquiry subject pre-filled", async ({ page }) => {
    const main = page.getByRole("main");
    await expect(main.getByRole("link", { name: /info@poolstuff\.co\.nz/ })).toHaveAttribute(
      "href",
      "mailto:info@poolstuff.co.nz?subject=PoolStuff%20Enquiry",
    );
  });

  test("the enquiry form is gone", async ({ page }) => {
    await expect(page.locator("form")).toHaveCount(0);
    await expect(page.getByRole("button", { name: /send message/i })).toHaveCount(0);
    await expect(page.getByLabel(/^Message$/)).toHaveCount(0);
  });

  test("hours block lists the weekday hours and a closed weekend", async ({ page }) => {
    // Scoped to the Hours list: on a desktop the phone card also prints the
    // opening hours, so a bare getByText matches two elements.
    const hours = page
      .getByRole("main")
      .getByRole("list")
      .filter({ hasText: /Sat .* Sun: Closed/ });
    await expect(hours.getByText(/Mon.*Fri: 8\.30am .* 5pm/)).toBeVisible();
    await expect(hours.getByText(/Sat .* Sun: Closed/)).toBeVisible();
  });

  // On a desktop a tel: link either does nothing or hands off to a random VoIP
  // app, so the numbers must render as plain text there.
  test("on a desktop the phone numbers are text, not callable links", async ({ page }) => {
    const touchPrimary = await page.evaluate(
      () => window.matchMedia("(hover: none) and (pointer: coarse)").matches,
    );
    expect(touchPrimary, "desktop should not report a touch-primary pointer").toBe(false);

    await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);

    const main = page.getByRole("main");
    await expect(main.getByText("09 274-7406").first()).toBeVisible();
    await expect(main.getByText("027 501-2513").first()).toBeVisible();
  });
});

test.describe("Contact page on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test("the phone numbers become tel: links that open the dialler", async ({ page }) => {
    await page.goto("/contact");

    // Guard the emulation itself, so this can't pass or fail for the wrong reason.
    const touchPrimary = await page.evaluate(
      () => window.matchMedia("(hover: none) and (pointer: coarse)").matches,
    );
    expect(touchPrimary, "phone emulation should report a touch-primary pointer").toBe(true);

    const main = page.getByRole("main");
    await expect(main.getByRole("link", { name: /09 274-7406/ }).first()).toHaveAttribute(
      "href",
      "tel:+6492747406",
    );
    await expect(main.getByRole("link", { name: /027 501-2513/ }).first()).toHaveAttribute(
      "href",
      "tel:+64275012513",
    );
  });
});
