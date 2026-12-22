// Applies every numbered migration (NNN-name.sql) in order, in one transaction.
// Usage: npm run migrate            apply all migrations
//        npm run migrate -- --list  show what would run, touch nothing
// All migrations are written to be re-runnable (IF NOT EXISTS / OR REPLACE / DROP IF EXISTS).
import { readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fail, loadEnv, repoRoot, requireBinary, requirePgEnv } from "./lib/database-env.mjs";

const directory = `${repoRoot}src/core/commerce/migrations/`;
const files = readdirSync(directory).filter(name => /^\d{3}-[\w-]+\.sql$/.test(name)).sort();
if (!files.length) fail(`No NNN-name.sql migrations found in ${directory}`);

if (process.argv.includes("--list")) {
  console.log(`${files.length} migrations would run, in this order:`);
  for (const name of files) console.log(`  ${name}`);
  process.exit(0);
}

loadEnv();
const env = requirePgEnv("applying migrations");
requireBinary("psql");

console.log(`Applying ${files.length} migrations: ${files.join(", ")}`);
const result = spawnSync(
  "psql",
  ["--no-psqlrc", "--quiet", "--set=ON_ERROR_STOP=1", "--single-transaction", ...files.flatMap(name => ["--file", directory + name])],
  // stderr is shown so SQL errors name the failing file and line; psql never prints the password.
  { env, stdio: ["ignore", "ignore", "inherit"] },
);
if (result.error || result.status !== 0) fail("Migration failed; the whole transaction was rolled back and nothing was applied.");
console.log(`✔ Applied ${files.length} migrations. Rehearse ownership/RLS and a real order before enabling sales.`);
