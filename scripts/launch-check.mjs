import { existsSync } from "node:fs";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const args = process.argv.slice(2), index = args.indexOf("--url");
const value = index >= 0 ? args[index + 1] : process.env.NEXT_PUBLIC_APP_URL;
let failures = 0;
function report(name, ready) { console.log(`[${ready ? "ok" : "pending"}] ${name}`); if (!ready) failures++; }
for (const name of ["NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "CLERK_SECRET_KEY", "NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SECRET_KEY", "CLERK_ADMIN_USER_IDS"]) report(name, !!process.env[name]);
let origin;
try {
  origin = new URL(value);
  if (origin.protocol !== "https:" && !(origin.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname))) throw new Error();
  if (origin.username || origin.password) throw new Error();
} catch { report("Valid HTTPS deployment URL (localhost allowed for rehearsal)", false); process.exit(1); }
async function check(path, options) {
  try {
    const response = await fetch(new URL(path, origin), { ...options, signal: AbortSignal.timeout(20_000), redirect: "error" });
    return { ok: response.ok, body: await response.json() };
  } catch { return { ok: false }; }
}
const alive = await check("/api/health"); report("Application liveness", alive.ok && alive.body?.status === "ok");
const secret = process.env.ORDER_NOTIFICATION_CRON_SECRET;
report("Scheduler credential configured", !!secret && secret.length >= 32);
if (secret?.length >= 32) {
  const health = await check("/api/health", { method: "POST", headers: { authorization: `Bearer ${secret}` } });
  for (const name of ["authentication", "database", "quotas", "sales"]) report(`Commerce readiness: ${name}`, health.body?.checks?.[name] === true);
}
const catalog = await check("/api/catalog"); report("Live model discovery (may use limited fallback)", catalog.ok && Array.isArray(catalog.body?.models) && catalog.body.models.length > 0);
console.log("This read-only check does not establish real sign-in, ownership/RLS, notification delivery, or courier settlement.");
process.exitCode = failures ? 1 : 0;
