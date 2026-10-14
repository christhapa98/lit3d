import { chmodSync, closeSync, openSync, existsSync, renameSync, rmSync } from "node:fs";
import { dirname, isAbsolute, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const output = process.argv[2], root = resolve(fileURLToPath(new URL("../", import.meta.url)));
if (!output || !isAbsolute(output) || resolve(output).startsWith(root + sep) || existsSync(output) || !existsSync(dirname(output))) {
  console.error("Provide a new absolute backup filename in an existing directory outside the repository."); process.exit(1);
}
let connection;
try { connection = new URL(process.env.SUPABASE_DATABASE_URL || ""); if (!["postgres:", "postgresql:"].includes(connection.protocol) || !connection.hostname || !connection.username || !connection.password || connection.pathname.length < 2) throw new Error(); } catch { console.error("Configure SUPABASE_DATABASE_URL privately before running a backup."); process.exit(1); }
const temporary = `${output}.partial`;
if (existsSync(temporary)) { console.error("A partial backup already exists; choose another filename."); process.exit(1); }
process.umask(0o077);
closeSync(openSync(temporary, "wx", 0o600));
const result = spawnSync("pg_dump", ["--format=custom", "--no-owner", "--no-acl", "--schema=public", `--file=${temporary}`], {
  env: { ...process.env, PGHOST: connection.hostname, PGPORT: connection.port || "5432", PGDATABASE: decodeURIComponent(connection.pathname.slice(1)), PGUSER: decodeURIComponent(connection.username), PGPASSWORD: decodeURIComponent(connection.password), PGSSLMODE: "require" },
  stdio: "ignore",
});
if (result.error || result.status !== 0) { rmSync(temporary, { force: true }); console.error("Backup failed. Check pg_dump availability and database access; no existing backup was overwritten."); process.exit(1); }
chmodSync(temporary, 0o600); renameSync(temporary, output);
console.log("Public-schema backup created. Verify restoration in a separate staging database before relying on it.");
