import { existsSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
let connection;
try {
  connection = new URL(process.env.SUPABASE_DATABASE_URL || "");
  if (!["postgres:", "postgresql:"].includes(connection.protocol) || !connection.hostname || !connection.username || !connection.password || connection.pathname.length < 2) throw new Error();
} catch { console.error("Configure a complete SUPABASE_DATABASE_URL privately before applying migrations."); process.exit(1); }
const directory = fileURLToPath(new URL("../src/core/commerce/migrations/", import.meta.url));
const files = readdirSync(directory).filter(name => /^\d{3}[-\w]+\.sql$/.test(name)).sort();
const result = spawnSync("psql", ["--no-psqlrc", "--set=ON_ERROR_STOP=1", "--single-transaction", ...files.flatMap(name => ["--file", directory + name])], {
  env: { ...process.env, PGHOST: connection.hostname, PGPORT: connection.port || "5432", PGDATABASE: decodeURIComponent(connection.pathname.slice(1)), PGUSER: decodeURIComponent(connection.username), PGPASSWORD: decodeURIComponent(connection.password), PGSSLMODE: "require" },
  stdio: "ignore",
});
if (result.error || result.status !== 0) { console.error("Migration failed; the transaction was rolled back. Check psql availability, credentials and SQL against staging."); process.exit(1); }
console.log(`Applied ${files.length} migrations in one transaction. Rehearse ownership/RLS and a real order before enabling sales.`);
