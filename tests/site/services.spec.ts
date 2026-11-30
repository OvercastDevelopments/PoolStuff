import { test, expect } from "@playwright/test";

test.describe("Services page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/services");
  });

  test("shows the three headline services", async ({ page }) => {
    await expect(page.getByRole("heading", { name: /our services/i, level: 1 })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /dolphin pool robot service centre/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /lovibond service centre/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /commercial aquatics pool fit outs/i }),
    ).toBeVisible();
  });

  test("lists the service centres and the fit-out panel", async ({ page }) => {
    // The closing "Request a Proposal" CTA was deleted in Nov 2026 at the
    // client's request, so this checks the panels that remain instead.
    for (const heading of [
      /Dolphin Pool Robot Service Centre/i,
      /Lovibond Service Centre/i,
      /Commercial Aquatics Pool Fit Outs/i,
      /Accessibility Service Centre/i,
    ]) {
      await expect(page.getByRole("heading", { name: heading })).toBeVisible();
    }
  });
});
