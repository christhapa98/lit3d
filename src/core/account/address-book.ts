import { z } from "zod";
import { deliveryAddressSchema } from "@/core/commerce/order-schema";
import { isContactPhone } from "@/core/commerce/contact";
export const savedAddressSchema = deliveryAddressSchema.extend({ id: z.string().min(1), label: z.string().trim().min(1).max(40), name: z.string().trim().min(2).max(100), phone: z.string().trim().max(25).refine(isContactPhone), district: z.string().trim().min(2).max(100), country: z.literal("NP"), isDefault: z.boolean() });
export type SavedAddress = z.infer<typeof savedAddressSchema>;
export function readAddresses(value: unknown): SavedAddress[] {
  if (!Array.isArray(value)) return [];
  const addresses = value.flatMap(item => { const parsed = savedAddressSchema.safeParse(item); return parsed.success ? [parsed.data] : []; });
  const seen = new Set<string>();
  const unique = addresses.filter(address => { if (seen.has(address.id)) return false; seen.add(address.id); return true; });
  const defaultId = unique.find(address => address.isDefault)?.id || unique[0]?.id;
  return unique.map(address => ({ ...address, isDefault: address.id === defaultId }));
}
export function upsertAddress(addresses: SavedAddress[], address: SavedAddress) {
  const parsed = savedAddressSchema.parse(address);
  const next = addresses.some(item => item.id === parsed.id) ? addresses.map(item => item.id === parsed.id ? parsed : item) : [...addresses, parsed];
  return readAddresses(parsed.isDefault ? next.map(item => ({ ...item, isDefault: item.id === parsed.id })) : next);
}
export function removeAddress(addresses: SavedAddress[], id: string) { return readAddresses(addresses.filter(address => address.id !== id)); }
