import "server-only";
import { getSettings } from "@/core/commerce/settings";
import { modelOffer } from "@/core/commerce/catalog-service";

// Streamed after the grid paints, so it can wait longer than the inline catalog budget.
export async function getFeaturedOffer(id: string) {
  const settings = await getSettings().catch(() => null);
  return modelOffer(id, settings, 6000);
}
