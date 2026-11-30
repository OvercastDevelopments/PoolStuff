import { defineConfig, devices } from "@playwright/test";
import fs from "node:fs";

/**
 * Loads .env.test, if present, so the suite runs against a Neon dev branch
 * instead of production. Values already in the environment win, so you can
 * still override on the command line.
 *
 * Without it, the admin specs refuse to run at all — they reset the admin
 * password and create, edit and delete real products. See
 * tests/helpers/reset-admin.ts. The read-only site specs run either way.
 */
function loadTestEnv() {
  if (!fs.existsSync(".env.test")) return;
  for (const line of fs.readFileSync(".env.test", "utf8").split(/\r?\n/)) {
    if (/^\s*(#|$)/.test(line)) continue;
    const match = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (!match) continue;
    const [, key, raw] = match;
    if (!process.env[key]) process.env[key] = raw.replace(/^["']|["']$/g, "");
  }
}
loadTestEnv();

// Only forwarded when actually set, so that without .env.test the dev server
// still falls back to .env.local rather than being handed empty strings.
const dbEnv = Object.fromEntries(
  ["DATABASE_URL", "DATABASE_URL_UNPOOLED", "POSTGRES_PRISMA_URL"]
    .filter((key) => process.env[key])
    .map((key) => [key, process.env[key] as string]),
);

const port = process.env.PORT ?? "3100";
const baseURL = process.env.BASE_URL ?? `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  timeout: 30_000,
  expect: { timeout: 5_000 },
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    testIdAttribute: "data-testid",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: {
    // Runs against `next dev`. Pointing this at a production build is the
    // more faithful target and worth doing, but it surfaces ~13 further
    // failures that need working through separately — don't switch it over
    // without budgeting for that.
    command: `PORT=${port} npm run dev`,
    env: dbEnv,
    port: Number(port),
    // Always start a fresh server. Reusing whatever happens to be on the port
    // silently ran the suite against the wrong database, the wrong Next
    // version, and a server whose node_modules had been swapped underneath it
    // — three separate wrong conclusions in one session.
    reuseExistingServer: false,
    timeout: 180_000,
    stdout: "ignore",
    stderr: "pipe",
  },
});
