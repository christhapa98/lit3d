import "server-only";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { adminDatabase } from "@/core/supabase/server";
import type { OrderLine } from "@/core/commerce/types";
export const reviewSchema = z.object({ orderId: z.uuid(), sku: z.string().regex(/^[A-Za-z0-9_-]{1,50}$/), rating: z.number().int().min(1).max(5), displayName: z.string().trim().min(1).max(50), body: z.string().trim().min(10).max(2000) });
export async function productReviews(sku: string) {
  if (!/^[A-Za-z0-9_-]{1,50}$/.test(sku)) throw new Error("INVALID_ORDER");
  const { data, error } = await adminDatabase().from("product_reviews").select("id,sku,rating,display_name,body,created_at").eq("sku", sku).order("created_at", { ascending: false }).limit(50);
  if (error) throw new Error("DATABASE_ERROR");
  return data || [];
}
export async function submitReview(raw: unknown) {
  const { userId } = await auth();
  if (!userId) throw new Error("UNAUTHORIZED");
  const input = reviewSchema.parse(raw), db = adminDatabase();
  const { data: order, error: readError } = await db.from("orders").select("items,status,payment_status").eq("id", input.orderId).eq("user_id", userId).single();
  if (readError || !order || order.status !== "completed" || order.payment_status !== "paid" || !(order.items as OrderLine[]).some(item => item.sku === input.sku)) throw new Error("REVIEW_NOT_ELIGIBLE");
  const { error } = await db.from("product_reviews").insert({ order_id: input.orderId, user_id: userId, sku: input.sku, rating: input.rating, display_name: input.displayName, body: input.body });
  if (error) throw new Error(error.code === "23505" ? "REVIEW_EXISTS" : "DATABASE_ERROR");
  return { saved: true };
}
