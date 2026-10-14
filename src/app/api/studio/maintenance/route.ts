import { requireScheduler } from "@/core/commerce/scheduler-auth";
import { adminDatabase } from "@/core/supabase/server";
import { commerceError } from "@/core/commerce/api-error";
export async function POST(request: Request) {
  try {
    requireScheduler(request);
    const { error } = await adminDatabase().from("commerce_request_limits").delete().lt("window_start", new Date(Date.now() - 24 * 60 * 60_000).toISOString());
    if (error) throw new Error("DATABASE_ERROR");
    return Response.json({ cleaned: true }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) { return commerceError(error); }
}
