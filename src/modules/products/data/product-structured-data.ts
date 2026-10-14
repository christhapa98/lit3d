import type { SalesOffer } from "@/core/commerce/storefront-settings";
export function productStructuredData(offer: SalesOffer, image: string | null, url: string) {
  return JSON.stringify({ "@context": "https://schema.org", "@type": "Product", name: offer.title, sku: offer.sku, image: image ? [image] : undefined, description: offer.includes, material: offer.material,
    offers: { "@type": "Offer", price: (offer.unitMinor / 100).toFixed(2), priceCurrency: "NPR", availability: "https://schema.org/PreOrder", url } }).replace(/</g, "\\u003c");
}
