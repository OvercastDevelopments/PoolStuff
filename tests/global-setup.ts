import type { FullConfig } from "@playwright/test";
import { resetAdmin } from "./helpers/reset-admin";

/**
 * This setup is destructive: it resets the `admin` user's password to a known
 * value, and the admin specs go on to create, edit and delete real products.
 * Playwright runs global setup on EVERY invocation, including when you select
 * only the read-only site specs — so "I'm just running tests/site" is not a
 * safe assumption.
 *
 * Local development points at the production Neon database, so without this
 * guard a test run silently resets the live admin password. That has already
 * happened once. Point DATABASE_URL at a Neon dev branch before running the
 * suite, or set ALLOW_PROD_DB_TESTS=1 if you genuinely mean to use this
 * database and have a way to put the password back.
 */
function assertSafeDatabase() {
  if (process.env.ALLOW_PROD_DB_TESTS === "1") return;

  const url = process.env.DATABASE_URL ?? process.env.POSTGRES_PRISMA_URL ?? "";
  const looksLikeTestDb = /\b(dev|test|staging|preview|localhost|127\.0\.0\.1)\b/i.test(url);

  if (!looksLikeTestDb) {
    throw new Error(
      [
        "",
        "Refusing to run the test suite against this database.",
        "",
        "Global setup resets the admin password, and the admin specs create,",
        "edit and delete real products. DATABASE_URL does not look like a dev",
        "or test database, so this would very likely hit production.",
        "",
        "Fix it one of two ways:",
        "  1. Point DATABASE_URL at a Neon dev branch (preferred), or",
        "  2. ALLOW_PROD_DB_TESTS=1 npx playwright test   (you are on your own)",
        "",
      ].join("\n"),
    );
  }
}

async function globalSetup(_config: FullConfig) {
  assertSafeDatabase();
  await resetAdmin();
}

export default globalSetup;
