import "server-only";
import { getCatalog } from "@/core/commerce/catalog-service";

export async function getFeaturedModels() {
  try {
    const catalog = await getCatalog("organizer", "downloadCount", 0, 4, false);
    return catalog.models;
  } catch {
    return null;
  }
}
