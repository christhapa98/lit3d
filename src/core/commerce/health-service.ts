import "server-only";
import { getSettings } from "@/core/commerce/settings";
import { adminDatabase } from "@/core/supabase/server";
import { requireScheduler } from "@/core/commerce/scheduler-auth";
export async function commerceHealth(request: Request) {
  requireScheduler(request);
  const authentication = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && !!process.env.CLERK_SECRET_KEY;
  let database = false, sales = false, quotas = false;
  try {
    const db = adminDatabase();
    const [settings, orders, limits] = await Promise.all([
      getSettings().catch(() => null),
      db.from("orders").select("id,request_hash,fulfillment,revision").limit(1),
      db.from("commerce_request_limits").select("bucket_key").limit(1),
    ]);
    database = !orders.error && settings !== null;
    quotas = !limits.error;
    sales = !!settings?.commerce?.enabled;
  } catch { /* Return readiness booleans without leaking connection errors or settings. */ }
  const ready = authentication && database && quotas && sales;
  return { ready, checks: { authentication, database, quotas, sales } };
}
