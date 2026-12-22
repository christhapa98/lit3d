import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

/** Repository root, independent of the directory the script is launched from. */
export const repoRoot = fileURLToPath(new URL("../../", import.meta.url));

/** Loads `.env.local` then `.env` from the repository root, like Next.js (earlier files and existing env vars win). */
export function loadEnv() {
  for (const name of [".env.local", ".env"]) {
    const file = `${repoRoot}${name}`;
    if (existsSync(file)) process.loadEnvFile(file);
  }
}

/**
 * Turns a postgres:// connection URL into libpq environment variables.
 * Returns null when the URL is missing or incomplete. Never logs the value.
 */
export function toPgEnv(value, sslMode = "require") {
  let url;
  try {
    url = new URL(value || "");
  } catch {
    return null;
  }
  if (!["postgres:", "postgresql:"].includes(url.protocol)) return null;
  if (!url.hostname || !url.username || !url.password || url.pathname.length < 2) return null;
  return {
    PGHOST: url.hostname,
    PGPORT: url.port || "5432",
    PGDATABASE: decodeURIComponent(url.pathname.slice(1)),
    PGUSER: decodeURIComponent(url.username),
    PGPASSWORD: decodeURIComponent(url.password),
    PGSSLMODE: sslMode,
  };
}

/** Reads SUPABASE_DATABASE_URL and exits with a clear message when it is unusable. */
export function requirePgEnv(purpose) {
  const env = toPgEnv(process.env.SUPABASE_DATABASE_URL, process.env.PGSSLMODE || "require");
  if (!env) fail(`Set a complete SUPABASE_DATABASE_URL (postgres://user:password@host:port/db) in .env.local or .env before ${purpose}.`);
  return { ...process.env, ...env };
}

/** Exits early when a PostgreSQL client binary is not on PATH. */
export function requireBinary(name) {
  const probe = spawnSync(name, ["--version"], { stdio: "ignore" });
  if (probe.error) fail(`${name} not found. Install the PostgreSQL client tools (macOS: brew install libpq && brew link --force libpq).`);
}

export function fail(message) {
  console.error(`✖ ${message}`);
  process.exit(1);
}
