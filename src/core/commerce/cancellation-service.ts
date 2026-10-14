import "server-only";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { adminDatabase } from "@/core/supabase/server";
const requestSchema = z.object({ reason: z.string().trim().min(5).max(1000) });
export async function requestCancellation(id: string, raw: unknown) {
  const { userId } = await auth();
  if (!userId) throw new Error("UNAUTHORIZED");
  z.uuid().parse(id);
  const { reason } = requestSchema.parse(raw), db = adminDatabase();
  const { data, error } = await db.from("orders").update({ cancellation_request: reason }).eq("id", id).eq("user_id", userId).in("status", ["received", "confirmed", "queued"]).is("cancellation_request", null).select("id").maybeSingle();
  if (error) throw new Error("DATABASE_ERROR");
  if (!data) throw new Error("CANCELLATION_UNAVAILABLE");
  return { requested: true };
}
