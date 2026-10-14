import "server-only";
import { requireAdmin } from "@/core/commerce/admin-service";
import { adminDatabase } from "@/core/supabase/server";
import { notificationDeliveryConfigured } from "@/core/commerce/notification-service";
import { getModel, getModels } from "@/core/commerce/makerworld";
export async function launchDiagnostics() {
  await requireAdmin();
  const db = adminDatabase();
  const [orders, notifications, reviews, source, listings, quotas, search] = await Promise.all([
    db.from("orders").select("id,request_hash,fulfillment,revision").limit(1),
    db.from("order_notifications").select("id").limit(1),
    db.from("product_reviews").select("id").limit(1),
    getModel("13849").then(() => true).catch(() => false),
    getModels().then(result => result.models.length > 0).catch(() => false),
    db.from("commerce_request_limits").select("bucket_key").limit(1),
    db.rpc("search_studio_orders", { search_term: "", page_number: 1 }),
  ]);
  let deploymentOrigin = false;
  try {
    const origin = new URL(process.env.NEXT_PUBLIC_APP_URL || "");
    deploymentOrigin = origin.protocol === "https:" && !origin.username && !origin.password && !["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname);
  } catch { /* Invalid or absent origin requires deployment configuration. */ }
  return { sharedQuotas: !quotas.error, adminSearch: !search.error, authentication: !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && !!process.env.CLERK_SECRET_KEY, notificationAdapter: notificationDeliveryConfigured(), schedulerCredential: (process.env.ORDER_NOTIFICATION_CRON_SECRET?.length || 0) >= 32, sourceListings: listings, orderSchema: !orders.error, notificationSchema: !notifications.error, reviewSchema: !reviews.error, sourceDetails: source, deploymentOrigin };
}
