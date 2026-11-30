import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

/**
 * Resets the admin user's password to "password" and clears the
 * mustChangePassword flag, so the admin specs can log in from a known state.
 *
 * This is destructive, and local development points DATABASE_URL at the
 * production Neon database — running it there resets the live admin password,
 * which happened on 2026-11-30. So it refuses unless the database looks like a
 * dev/test one.
 *
 * It lives here rather than in Playwright's global setup because global setup
 * runs on every invocation, including for the read-only site specs, which made
 * the whole suite unrunnable and reset production credentials for tests that
 * never needed a database at all.
 */
function assertSafeDatabase() {
  if (process.env.ALLOW_PROD_DB_TESTS === "1") return;

  const url = process.env.DATABASE_URL ?? process.env.POSTGRES_PRISMA_URL ?? "";
  const looksLikeTestDb = /\b(dev|test|staging|preview|localhost|127\.0\.0\.1)\b/i.test(url);

  if (!looksLikeTestDb) {
    throw new Error(
      [
        "",
        "Refusing to run the admin specs against this database.",
        "",
        "They reset the admin password and create, edit and delete real",
        "products. DATABASE_URL does not look like a dev or test database,",
        "so this would very likely hit production.",
        "",
        "  1. Point DATABASE_URL at a Neon dev branch (preferred), or",
        "  2. ALLOW_PROD_DB_TESTS=1 npx playwright test   (you are on your own)",
        "",
        "The site specs need none of this and run without it.",
        "",
      ].join("\n"),
    );
  }
}

let done: Promise<void> | undefined;

export function resetAdmin(): Promise<void> {
  // Memoised: the admin specs call this from beforeEach, but it only needs to
  // happen once per run.
  done ??= (async () => {
    assertSafeDatabase();
    const prisma = new PrismaClient();
    try {
      const passwordHash = await bcrypt.hash("password", 10);
      await prisma.user.upsert({
        where: { username: "admin" },
        update: { passwordHash, mustChangePassword: false },
        create: { username: "admin", passwordHash, mustChangePassword: false },
      });
    } finally {
      await prisma.$disconnect();
    }
  })();
  return done;
}
