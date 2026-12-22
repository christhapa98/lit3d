import "server-only";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { adminDatabase } from "@/core/supabase/server";
import { settingsSchema } from "@/core/commerce/settings-schema";
import { orderTransitions } from "@/core/commerce/order-transitions";
import { getModel } from "@/core/commerce/makerworld";
import { withStudioProfiles } from "@/core/commerce/studio-profiles";
import { invalidateSettings } from "@/core/commerce/settings";
import { mapLimit } from "@/core/lib/map-limit";
import { isOfferAvailable } from "@/core/commerce/storefront-settings";
import { productionSchema } from "@/core/commerce/production-schema";
import type { Order } from "@/core/commerce/types";
export async function requireAdmin() {
    if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY)
        throw new Error("SETUP_REQUIRED");
    const { userId } = await auth();
    if (!userId)
        throw new Error("UNAUTHORIZED");
    const admins = (process.env.CLERK_ADMIN_USER_IDS || "").split(",").map(s => s.trim()).filter(Boolean);
    if (!admins.includes(userId))
        throw new Error("ADMIN_REQUIRED");
}
export async function adminSnapshot(raw: unknown = {}) {
    await requireAdmin();
    const { page, search } = z.object({ page: z.coerce.number().int().min(1).max(10000).default(1), search: z.string().trim().max(120).default("") }).parse(raw);
    const db = adminDatabase();
    const [settings, orders] = await Promise.all([db.from("business_settings").select("value").eq("id", "store").maybeSingle(), db.rpc("search_studio_orders", { search_term: search, page_number: page })]);
    if (settings.error || orders.error)
        throw new Error("DATABASE_ERROR");
    return { settings: settings.data ? settingsSchema.parse(settings.data.value) : null, orders: (orders.data?.orders || []) as Order[], total: orders.data?.total || 0, page };
}
export async function saveSettings(raw: unknown) {
    await requireAdmin();
    const value = settingsSchema.parse(raw);
    if (value.commerce?.enabled) {
        const active = value.commerce.offers.filter(offer => offer.active);
        if (active.some(offer => !isOfferAvailable(offer, value.approvedModelIds))) throw new Error("LICENSE_REQUIRED");
        await mapLimit(active, 6, async offer => {
            const model = withStudioProfiles(await getModel(offer.modelId), value);
            const profile = model.profiles.find(profile => profile.id === offer.profileId);
            if (!profile || profile.seconds <= 0 || profile.grams <= 0 || !profile.materials.includes(offer.material)) throw new Error("PRODUCT_UNAVAILABLE");
        });
    }
    const { error } = await adminDatabase().from("business_settings").upsert({ id: "store", value });
    if (error)
        throw new Error("DATABASE_ERROR");
    invalidateSettings();
    return { saved: true };
}
const updateSchema = z.object({ id: z.uuid(), status: z.enum(["received", "confirmed", "queued", "printing", "quality_check", "ready", "dispatched", "completed", "cancelled"]), payment_status: z.enum(["unpaid", "paid", "refunded"]), revision: z.number().int().nonnegative().optional(), production: productionSchema.optional() });

export async function updateOrder(raw: unknown) {
    await requireAdmin();
    const input = updateSchema.parse(raw), db = adminDatabase();
    const { data: old, error: readError } = await db.from("orders").select("status,payment_status,revision,production,fulfillment").eq("id", input.id).single();
    if (readError || !old)
        throw new Error("NOT_FOUND");
    if ((input.revision !== undefined && input.revision !== (old.revision || 0)) || (input.production && input.revision === undefined)) throw new Error("ORDER_CHANGED");
    if (input.status !== old.status && !orderTransitions[old.status]?.includes(input.status))
        throw new Error("INVALID_ORDER");
    if ((input.payment_status === "refunded" && old.payment_status !== "paid" && old.payment_status !== "refunded") || (old.payment_status === "refunded" && input.payment_status !== "refunded"))
        throw new Error("INVALID_ORDER");
    const production = input.production || old.production;
    if (input.status === "printing" && (!production?.operator?.trim() || !production?.printer?.trim())) throw new Error("PRODUCTION_DETAILS_REQUIRED");
    if (input.status === "ready" && !production?.note?.trim()) throw new Error("PRODUCTION_DETAILS_REQUIRED");
    if (input.status === "dispatched" && old.fulfillment?.paymentMethod !== "cash_delivery") throw new Error("INVALID_ORDER");
    if (input.status === "completed" && old.status !== "completed" && old.fulfillment?.paymentMethod === "cash_delivery" && old.status !== "dispatched") throw new Error("INVALID_ORDER");
    if (input.status === "completed" && input.payment_status !== "paid" && !(old.status === "completed" && input.payment_status === "refunded")) throw new Error("INVALID_ORDER");
    if (old.payment_status === "paid" && input.payment_status === "unpaid") throw new Error("INVALID_ORDER");
    if (input.payment_status !== old.payment_status && ["paid", "refunded"].includes(input.payment_status) && !input.production?.paymentReference.trim()) throw new Error("PAYMENT_REFERENCE_REQUIRED");
    const { data, error } = await db.from("orders").update({ ...(input.production ? { production: input.production } : {}), status: input.status, payment_status: input.payment_status }).eq("id", input.id).eq("revision", old.revision || 0).eq("status", old.status).eq("payment_status", old.payment_status).select("id").maybeSingle();
    if (error) throw new Error("DATABASE_ERROR");
    if (!data) throw new Error("ORDER_CHANGED");
    return { saved: true };
}
