import { z } from "zod";
import type { Estimate, PrintProfile } from "@/core/commerce/types";
export const pricingSchema = z.object({ materialPerGram: z.number().finite().nonnegative(), machinePerHour: z.number().finite().nonnegative(), setup: z.number().finite().nonnegative(), markupPercent: z.number().finite().min(0).max(1000), minimum: z.number().finite().nonnegative(), leadDays: z.number().int().min(0).max(365) });
export function estimate(profile: PrintProfile, quantity: number, raw: unknown): Estimate {
    const p = pricingSchema.parse(raw);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20 || !Number.isFinite(profile.seconds) || !Number.isFinite(profile.grams) || profile.seconds <= 0 || profile.grams <= 0)
        throw new Error("INVALID_ESTIMATE");
    if (p.materialPerGram === 0 && p.machinePerHour === 0 && p.setup === 0 && p.minimum === 0)
        throw new Error("PRICING_NOT_CONFIGURED");
    const base = profile.grams * p.materialPerGram + profile.seconds / 3600 * p.machinePerHour;
    const unitMinor = Math.round(Math.max(p.minimum, (base + p.setup) * (1 + p.markupPercent / 100)) * 100);
    if (!Number.isSafeInteger(unitMinor) || unitMinor <= 0)
        throw new Error("INVALID_ESTIMATE");
    const totalMinor = unitMinor * quantity;
    if (!Number.isSafeInteger(totalMinor))
        throw new Error("INVALID_ESTIMATE");
    return { unitMinor, totalMinor, printHours: profile.seconds / 3600 * quantity, quantity };
}
export function money(minor: number, locale = "en") { return new Intl.NumberFormat(locale, { style: "currency", currency: "NPR", maximumFractionDigits: 2 }).format(minor / 100); }
