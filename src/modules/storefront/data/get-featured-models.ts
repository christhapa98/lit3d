import "server-only";
import { getCatalog } from "@/core/commerce/catalog-service";
import { featuredCount } from "@/modules/storefront/data/featured-count";

export async function getFeaturedModels() {
  try {
    const catalog = await getCatalog("organizer", "downloadCount", 0, featuredCount, false);
    return catalog.models;
  } catch {
    return null;
  }
}
