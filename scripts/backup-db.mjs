// Dumps the public schema to a private file outside the repository.
// Usage: npm run backup -- /ABSOLUTE/PATH/OUTSIDE/REPO/backup.dump
import { chmodSync, closeSync, existsSync, openSync, renameSync, rmSync, statSync } from "node:fs";
import { dirname, isAbsolute, resolve, sep } from "node:path";
import { spawnSync } from "node:child_process";
import { fail, loadEnv, repoRoot, requireBinary, requirePgEnv } from "./lib/database-env.mjs";

const output = process.argv[2] && resolve(process.argv[2]);
if (!output || !isAbsolute(process.argv[2])) fail("Usage: npm run backup -- /ABSOLUTE/PATH/backup.dump");
if (output.startsWith(resolve(repoRoot) + sep)) fail("Backups contain customer data; write them outside the repository.");
if (existsSync(output)) fail("That file already exists; choose a new filename (backups are never overwritten).");
if (!existsSync(dirname(output))) fail(`Directory does not exist: ${dirname(output)}`);

loadEnv();
const env = requirePgEnv("running a backup");
requireBinary("pg_dump");
requireBinary("pg_restore");

const temporary = `${output}.partial`;
if (existsSync(temporary)) fail(`A leftover ${temporary} exists from an interrupted run; delete it or choose another filename.`);

process.umask(0o077);
closeSync(openSync(temporary, "wx", 0o600));
const cleanUp = () => rmSync(temporary, { force: true });
process.on("SIGINT", () => { cleanUp(); fail("Backup interrupted; partial file removed."); });

console.log("Dumping public schema…");
const dump = spawnSync("pg_dump", ["--format=custom", "--no-owner", "--no-acl", "--schema=public", `--file=${temporary}`], {
  env,
  stdio: ["ignore", "ignore", "inherit"],
});
if (dump.error || dump.status !== 0) {
  cleanUp();
  fail("pg_dump failed (see error above). A server/client version mismatch needs a newer pg_dump. No existing file was touched.");
}

// Prove the archive is readable before declaring success.
const verify = spawnSync("pg_restore", ["--list", temporary], { stdio: ["ignore", "pipe", "inherit"], encoding: "utf8" });
const entries = verify.stdout?.split("\n").filter(line => line && !line.startsWith(";")).length ?? 0;
if (verify.status !== 0 || entries === 0) {
  cleanUp();
  fail("The dump could not be read back by pg_restore; it was discarded.");
}

chmodSync(temporary, 0o600);
renameSync(temporary, output);
const megabytes = (statSync(output).size / 1024 / 1024).toFixed(2);
console.log(`✔ Backup written (${megabytes} MB, ${entries} archive entries, owner-only permissions).`);
console.log("It contains customer data: store it securely and test a restore into staging before relying on it.");
