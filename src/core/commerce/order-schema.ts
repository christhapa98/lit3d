import { z } from "zod";
import { isContactPhone } from "@/core/commerce/contact";
export const lineSchema = z.object({ modelId: z.string().regex(/^\d{1,12}$/), profileId: z.string().regex(/^\d{1,12}$/), quantity: z.number().int().min(1).max(20), sku: z.string().max(50).optional(), color: z.string().max(50).optional() });
export const quoteSchema = z.object({ deliveryCity: z.string().trim().max(100).optional(), items: z.array(lineSchema).min(1).max(20) });
export const deliveryAddressSchema = z.object({ street: z.string().trim().min(5).max(300), city: z.string().trim().min(1).max(100), landmark: z.string().trim().max(200).optional(), country: z.literal("NP").optional(), district: z.string().trim().min(2).max(100).optional() });
export const customerSchema = z.object({ name: z.string().trim().min(2).max(100), email: z.email().max(200), phone: z.string().trim().min(7).max(25).refine(isContactPhone, "Enter a usable phone number"), notes: z.string().trim().max(500).optional(), deliveryAddress: deliveryAddressSchema.optional() });
export const orderSchema = quoteSchema.extend({ customer: customerSchema, requestId: z.uuid(), expectedPolicyHash: z.string().regex(/^[a-f0-9]{64}$/).optional(), acceptedPolicies: z.boolean().optional(), expectedTotalMinor: z.number().int().positive().safe() });
