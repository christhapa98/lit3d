import "server-only";
import { auth } from "@clerk/nextjs/server";
import { isIP } from "node:net";
import { adminDatabase } from "@/core/supabase/server";
import { createHash } from "node:crypto";
const buckets = new Map<string, { count: number; until: number }>();
function bucketKey(request: Request, scope: string, actor = "") {
  const header = process.env.TRUSTED_CLIENT_IP_HEADER;
  const raw = header && ["x-forwarded-for", "x-real-ip", "cf-connecting-ip"].includes(header) ? request.headers.get(header)?.split(",")[0].trim() || "" : "";
  const address = isIP(raw) ? raw : "shared";
  return createHash("sha256").update(`${scope}:${actor || address}`).digest("hex");
}
/** Local protection is retained for development; production uses the shared database quota. */
export function guardRequest(request: Request, scope: string, limit = 30, now = Date.now()) {
  const key = bucketKey(request, scope);
  const current = buckets.get(key);
  if (current && current.until > now) {
    if (current.count >= limit) throw new Error("RATE_LIMITED");
    current.count++;
  } else { buckets.delete(key); buckets.set(key, { count: 1, until: now + 60_000 }); }
  if (buckets.size > 4096) buckets.delete(buckets.keys().next().value!);
}
export async function guardCommerceRequest(request: Request, scope: string, limit = 30) {
  const mode = process.env.COMMERCE_RATE_LIMIT_MODE || (process.env.NODE_ENV === "production" ? "database" : "process");
  if (mode === "process") { guardRequest(request, scope, limit); return; }
  if (mode !== "database") throw new Error("SETUP_REQUIRED");
  const actor = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY ? (await auth()).userId || "" : "";
  const { data, error } = await adminDatabase().rpc("consume_commerce_quota", { bucket: bucketKey(request, scope, actor), quota: limit });
  if (error || typeof data !== "boolean") throw new Error("DATABASE_ERROR");
  if (!data) throw new Error("RATE_LIMITED");
}
function originOf(value: string | undefined) {
  try { return value ? new URL(value).origin : null; } catch { return null; }
}
/**
 * 403 for a browser request from another site, else null. Behind a reverse proxy `request.url` holds the
 * server's bind address, so the public origin comes from NEXT_PUBLIC_APP_URL.
 */
export function rejectCrossOrigin(request: Request): Response | null {
  const origin = request.headers.get("origin");
  if (!origin || origin === originOf(process.env.NEXT_PUBLIC_APP_URL) || origin === originOf(request.url)) return null;
  return Response.json({ code: "UNAUTHORIZED" }, { status: 403 });
}
export async function readCommerceBody(request: Request, maxBytes = 64 * 1024) {
  if (Number(request.headers.get("content-length") || 0) > maxBytes) throw new Error("PAYLOAD_TOO_LARGE");
  const reader = request.body?.getReader();
  if (!reader) throw new Error("INVALID_ORDER");
  let bytes = 0, text = "";
  const decoder = new TextDecoder();
  try {
    while (true) {
      const chunk = await reader.read(); if (chunk.done) break;
      bytes += chunk.value.byteLength;
      if (bytes > maxBytes) { await reader.cancel(); throw new Error("PAYLOAD_TOO_LARGE"); }
      text += decoder.decode(chunk.value, { stream: true });
    }
    return JSON.parse(text + decoder.decode()) as unknown;
  } catch (error) { if (error instanceof Error && error.message === "PAYLOAD_TOO_LARGE") throw error; throw new Error("INVALID_ORDER"); }
  finally { reader.releaseLock(); }
}
