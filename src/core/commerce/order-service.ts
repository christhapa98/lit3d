import "server-only";
import { deliveryRate } from "@/core/commerce/delivery-rate";
import { calculateTax } from "@/core/commerce/tax";
import { createHash } from "node:crypto";
import { auth } from "@clerk/nextjs/server";
import { adminDatabase } from "@/core/supabase/server";
import { getSettings } from "@/core/commerce/settings";
import { getModel } from "@/core/commerce/makerworld";
import { withStudioProfiles } from "@/core/commerce/studio-profiles";
import { estimate } from "@/core/commerce/pricing";
import { orderSchema, quoteSchema } from "@/core/commerce/order-schema";
import { isOfferAvailable } from "@/core/commerce/storefront-settings";
import type { Order, OrderLine } from "@/core/commerce/types";
function requestHash(input: ReturnType<typeof orderSchema.parse>) {
    return createHash("sha256").update(JSON.stringify({ customer: input.customer, items: [...input.items].sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b))), total: input.expectedTotalMinor, policies: input.expectedPolicyHash, accepted: input.acceptedPolicies })).digest("hex");
}
function existingOrder(order: Order & { request_hash?: string }, hash: string) {
    if (order.request_hash && order.request_hash !== hash) throw new Error("REQUEST_CHANGED");
    return customerOrder(order);
}
function customerOrder(order: Order): Order {
    const safe = { ...order } as Order & { request_hash?: string };
    delete safe.request_hash;
    if (!order.production) return safe;
    return { ...safe, production: { readyDate: order.production.readyDate, operator: "", printer: "", note: "", paymentReference: "" } };
}
export async function quote(raw: unknown) {
    const { items, deliveryCity } = quoteSchema.parse(raw), settings = await getSettings();
    const keys = items.map(i => `${i.modelId}:${i.profileId}:${i.sku || ""}:${i.color || ""}`);
    if (new Set(keys).size !== keys.length)
        throw new Error("INVALID_ORDER");
    const lines: OrderLine[] = await Promise.all(items.map(async (item) => {
        const m = withStudioProfiles(await getModel(item.modelId), settings), p = m.profiles.find(p => p.id === item.profileId);
        if (!p)
            throw new Error("PROFILE_UNAVAILABLE");
        const offer = item.sku ? settings.commerce?.offers.find(offer => offer.sku === item.sku) : undefined;
        if (item.sku && (!offer || !isOfferAvailable(offer, settings.approvedModelIds) || offer.modelId !== m.id || offer.profileId !== p.id || !offer.colors.includes(item.color || "") || !p.materials.includes(offer.material))) throw new Error("PRODUCT_UNAVAILABLE");
        if (p.seconds <= 0 || p.grams <= 0 || !Number.isFinite(p.seconds) || !Number.isFinite(p.grams)) throw new Error("INVALID_ESTIMATE");
        const price = offer ? { unitMinor: offer.unitMinor, totalMinor: offer.unitMinor * item.quantity, quantity: item.quantity, printHours: p.seconds / 3600 * item.quantity } : estimate(p, item.quantity, settings.pricing);
        if (!Number.isSafeInteger(price.totalMinor)) throw new Error("INVALID_ORDER");
        return { ...item, key: `${m.id}:${p.id}${item.sku ? `:${item.sku}:${item.color || ""}` : ""}`, title: offer?.title || m.title, profileTitle: p.title, image: m.image, specification: offer ? { dimensions: offer.dimensions, includes: offer.includes, instructions: offer.instructions, material: offer.material } : undefined, ...price, sourceUrl: m.sourceUrl, grams: p.grams, seconds: p.seconds, materials: p.materials, license: m.license };
    }));
    if (settings.commerce?.enabled && lines.reduce((sum, line) => sum + line.printHours, 0) > settings.commerce.maxOrderHours) throw new Error("CAPACITY_EXCEEDED");
    const deliveryWeightGrams = Math.ceil(lines.reduce((sum, line) => sum + line.grams * line.quantity, 0)) + (settings.commerce?.packagingGrams || 0);
    let delivery: { feeMinor?: number; pending: boolean } = { feeMinor: 0, pending: false };
    let deliveryUnavailable = false;
    try { if (settings.commerce?.paymentMethod === "cash_delivery") delivery = deliveryRate(settings.commerce, deliveryWeightGrams, deliveryCity); } catch (error) {
        if (!(error instanceof Error) || error.message !== "DELIVERY_UNAVAILABLE") throw error;
        delivery = { pending: true }; deliveryUnavailable = true;
    }
    const fulfillment = settings.commerce ? { city: settings.commerce.pickupCity, instructions: settings.commerce.paymentMethod === "cash_delivery" ? settings.commerce.deliveryInstructions || "" : settings.commerce.pickupInstructions, deliveryWeightGrams, deliveryCoverage: settings.commerce.deliveryCoverage, deliveryCities: settings.commerce.deliveryCities, deliveryFeeMinor: settings.commerce.paymentMethod === "cash_delivery" ? delivery.feeMinor : undefined, contact: settings.commerce.supportPhone, paymentMethod: settings.commerce.paymentMethod, paymentInstructions: settings.commerce.paymentInstructions, cancellationPolicy: settings.commerce.cancellationPolicy, returnsPolicy: settings.commerce.returnsPolicy, privacyPolicy: settings.commerce.privacyPolicy } : undefined;
    const leadDays = Math.max(settings.pricing.leadDays, ...lines.map(line => settings.commerce?.offers.find(offer => offer.sku === line.sku)?.leadDays || 0));
    const totalMinor = lines.reduce((sum, line) => sum + line.totalMinor, 0);
    if (!Number.isSafeInteger(totalMinor)) throw new Error("INVALID_ORDER");
    const taxes = calculateTax(totalMinor, settings.commerce?.taxRateBps || 0);
    const deliveryFeeMinor = delivery.feeMinor || 0;
    if (!Number.isSafeInteger(taxes.totalMinor + deliveryFeeMinor)) throw new Error("INVALID_ORDER");
    const policyHash = settings.commerce ? createHash("sha256").update(JSON.stringify({ fulfillment, business: settings.business, leadDays, taxRateBps: settings.commerce.taxRateBps || 0, taxLabel: settings.commerce.taxLabel || "" })).digest("hex") : undefined;
    return { deliveryUnavailable, deliveryFeePending: delivery.pending, deliveryWeightGrams, policyHash, fulfillment, commerceEnabled: !!settings.commerce?.enabled, items: lines, ...taxes, totalMinor: taxes.totalMinor + deliveryFeeMinor, deliveryFeeMinor, taxRateBps: settings.commerce?.taxRateBps || 0, taxLabel: settings.commerce?.taxLabel || "", leadDays, business: settings.business, currency: "NPR" };
}
export async function placeOrder(raw: unknown) {
    if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY)
        throw new Error("SETUP_REQUIRED");
    const { userId } = await auth();
    if (!userId)
        throw new Error("UNAUTHORIZED");
    const input = orderSchema.parse(raw), hash = requestHash(input), db = adminDatabase();
    const existing = await db.from("orders").select("*").eq("user_id", userId).eq("request_id", input.requestId).maybeSingle();
    if (existing.error)
        throw new Error("DATABASE_ERROR");
    if (existing.data)
        return existingOrder(existing.data as Order, hash);
    const q = await quote({ ...input, deliveryCity: input.customer.deliveryAddress?.city }), id = crypto.randomUUID();
    if (!q.commerceEnabled) throw new Error("CHECKOUT_NOT_READY");
    if (q.deliveryUnavailable) throw new Error("DELIVERY_UNAVAILABLE");
    if (q.deliveryFeePending) throw new Error("DELIVERY_ADDRESS_REQUIRED");
    if (q.fulfillment?.paymentMethod === "cash_delivery") {
        const address = input.customer.deliveryAddress;
        if (!address) throw new Error("DELIVERY_ADDRESS_REQUIRED");
        if (q.fulfillment.deliveryCoverage === "nepal") {
            if (address.country !== "NP" || !address.district) throw new Error("DELIVERY_ADDRESS_REQUIRED");
        } else if (!q.fulfillment.deliveryCities?.some(city => city.toLowerCase() === address.city.toLowerCase())) throw new Error("DELIVERY_UNAVAILABLE");
    }
    if (!input.acceptedPolicies) throw new Error("POLICIES_REQUIRED");
    if (q.totalMinor !== input.expectedTotalMinor)
        throw new Error("PRICE_CHANGED");
    if (input.expectedPolicyHash !== q.policyHash) throw new Error("POLICIES_CHANGED");
    const row = { id, user_id: userId, request_id: input.requestId, request_hash: hash, customer: input.customer, items: q.items, total_minor: q.totalMinor, currency: "NPR", business: q.business, lead_days: q.leadDays, fulfillment: q.fulfillment, subtotal_minor: q.subtotalMinor, tax_minor: q.taxMinor, tax_rate_bps: q.taxRateBps, tax_label: q.taxLabel, accepted_policies: { at: new Date().toISOString(), hash: q.policyHash }, events: [{ at: new Date().toISOString(), status: "received", payment_status: "unpaid", note: "" }] };
    const { data, error } = await db.from("orders").insert(row).select("*").single();
    if (error) {
        if (error.code === "23505") {
            const retry = await db.from("orders").select("*").eq("user_id", userId).eq("request_id", input.requestId).single();
            if (retry.data)
                return existingOrder(retry.data as Order, hash);
        }
        throw new Error("DATABASE_ERROR");
    }
    return customerOrder(data as Order);
}
export async function getOrders(id?: string, page = 1) {
    if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY)
        throw new Error("SETUP_REQUIRED");
    const { userId } = await auth();
    if (!userId)
        throw new Error("UNAUTHORIZED");
    if (!Number.isInteger(page) || page < 1 || page > 10000) throw new Error("INVALID_ORDER");
    let query = adminDatabase().from("orders").select("*").eq("user_id", userId).order("created_at", { ascending: false }).order("id", { ascending: false });
    if (id)
        query = query.eq("id", id);
    const { data, error } = await query.range((page - 1) * 50, id ? (page - 1) * 50 : page * 50 - 1);
    if (error)
        throw new Error("DATABASE_ERROR");
    return ((data || []) as Order[]).map(customerOrder);
}
