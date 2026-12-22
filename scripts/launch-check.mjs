// Read-only pre-launch check. Prints [ok]/[pending] per item and exits 1 if anything is pending.
// Usage: npm run launch:check -- --url https://your-deployment   (defaults to NEXT_PUBLIC_APP_URL)
import { loadEnv } from "./lib/database-env.mjs";

loadEnv();
const args = process.argv.slice(2);
const urlIndex = args.indexOf("--url");
const target = urlIndex >= 0 ? args[urlIndex + 1] : process.env.NEXT_PUBLIC_APP_URL;
const results = [];

function report(name, ready, detail) {
  results.push(ready);
  console.log(`[${ready ? "ok" : "pending"}] ${name}${!ready && detail ? ` — ${detail}` : ""}`);
}

function parseOrigin(value) {
  try {
    const url = new URL(value);
    const local = url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if ((url.protocol !== "https:" && !local) || url.username || url.password) return null;
    return url;
  } catch {
    return null;
  }
}

async function request(path, options) {
  try {
    const response = await fetch(new URL(path, origin), { ...options, signal: AbortSignal.timeout(20_000), redirect: "error" });
    const body = await response.json().catch(() => undefined);
    return { ok: response.ok, status: response.status, body, detail: body === undefined ? `HTTP ${response.status}, non-JSON response` : `HTTP ${response.status}` };
  } catch (error) {
    return { ok: false, detail: error?.name === "TimeoutError" ? "timed out after 20s" : "unreachable" };
  }
}

console.log("Configuration");
for (const name of ["NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "CLERK_SECRET_KEY", "NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SECRET_KEY", "CLERK_ADMIN_USER_IDS"]) {
  report(name, !!process.env[name], "not set");
}
const secret = process.env.ORDER_NOTIFICATION_CRON_SECRET;
report("ORDER_NOTIFICATION_CRON_SECRET (≥32 chars)", !!secret && secret.length >= 32, secret ? "too short" : "not set");

const origin = parseOrigin(target);
console.log(`\nDeployment ${origin ? origin.origin : ""}`);
if (!origin) {
  report("Deployment URL", false, "pass --url https://… or set NEXT_PUBLIC_APP_URL (http only for localhost)");
} else {
  const alive = await request("/api/health");
  report("Liveness (GET /api/health)", alive.ok && alive.body?.status === "ok", alive.detail);

  if (secret?.length >= 32) {
    // 503 is expected when something is not ready; the body still lists each check.
    const health = await request("/api/health", { method: "POST", headers: { authorization: `Bearer ${secret}` } });
    for (const name of ["authentication", "database", "quotas", "sales"]) {
      report(`Readiness: ${name}`, health.body?.checks?.[name] === true, health.body?.checks ? "check failed" : health.detail);
    }
  }

  const catalog = await request("/api/catalog");
  const models = Array.isArray(catalog.body?.models) ? catalog.body.models.length : 0;
  report(`Catalog discovery (${models} models)`, catalog.ok && models > 0, catalog.ok ? "no models returned" : catalog.detail);
}

const pending = results.filter(ready => !ready).length;
console.log(`\n${results.length - pending}/${results.length} ready${pending ? `, ${pending} pending` : ""}.`);
console.log("Not covered: real sign-in, ownership/RLS, notification delivery, courier settlement.");
process.exitCode = pending ? 1 : 0;
