import { commerceError } from "@/core/commerce/api-error";
import { catalogOffer } from "@/core/commerce/catalog-service";
import { getModel } from "@/core/commerce/makerworld";
import { getSettings } from "@/core/commerce/settings";
import { withServerTiming } from "@/core/lib/server-timing";
import type { CatalogOffer } from "@/core/commerce/types";

// Unlike a listing, a failed lookup is an error here, so the client can retry it.
async function handler(request: Request) {
  const id = new URL(request.url).searchParams.get("id") || "";
  try {
    const settings = await getSettings().catch(() => null);
    const offer: CatalogOffer = settings ? catalogOffer(await getModel(id), settings) : { approved: true, configured: false };
    return Response.json(offer, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    return commerceError(error);
  }
}

export const GET = withServerTiming(handler);
