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
/**
 * The production Neon endpoint. Matching it exactly beats guessing from the
 * branch name: Neon names endpoints randomly, so the dev branch's host
 * ("ep-royal-mountain-a7lalohu") contains no "dev" at all, and an earlier
 * heuristic version of this check would have refused it.
 */
const PRODUCTION_ENDPOINT = "ep-noisy-grass-a76hg8kv";

function assertSafeDatabase() {
  if (process.env.ALLOW_PROD_DB_TESTS === "1") return;

  const url = process.env.DATABASE_URL ?? process.env.POSTGRES_PRISMA_URL ?? "";

  if (!url) {
    throw new Error(
      "No DATABASE_URL is set, so this cannot tell which database it would " +
        "write to. Create .env.test from .env.test.example.",
    );
  }

  if (url.includes(PRODUCTION_ENDPOINT)) {
    throw new Error(
      [
        "",
        "Refusing to run the admin specs against PRODUCTION.",
        "",
        `DATABASE_URL points at ${PRODUCTION_ENDPOINT}, the live database.`,
        "These specs reset the admin password and create, edit and delete",
        "real products. This already reset the live admin password once.",
        "",
        "Put the Neon dev branch connection string in .env.test",
        "(see .env.test.example). The site specs need none of this.",
        "",
      ].join("\n"),
    );
  }
}

/**
 * Deliberately NOT memoised. password.spec.ts changes the admin password
 * through the UI and relies on its afterEach calling this to put it back; if
 * this only ran once per process that restore would be a no-op and every
 * later admin spec would fail to log in. (It did — the whole suite caught it
 * the first time it ran end to end.)
 */
export async function resetAdmin(): Promise<void> {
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
}
