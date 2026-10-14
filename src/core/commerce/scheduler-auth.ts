import "server-only";
import { timingSafeEqual } from "node:crypto";
export function requireScheduler(request: Request) {
  const secret = process.env.ORDER_NOTIFICATION_CRON_SECRET;
  if (!secret || secret.length < 32) throw new Error("SETUP_REQUIRED");
  const expected = Buffer.from(`Bearer ${secret}`), supplied = Buffer.from(request.headers.get("authorization") || "");
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) throw new Error("UNAUTHORIZED");
}
