import { getTranslations } from "next-intl/server";
import { productReviews } from "@/core/commerce/review-service";
export async function ProductReviews({ sku }: { sku: string }) {
  const t = await getTranslations("Commerce"), reviews = await productReviews(sku).catch(() => null);
  return <details className="mt-4 border-t border-border pt-4"><summary className="cursor-pointer text-sm font-medium">{t("customerReviews")}</summary>{reviews?.length ? <ul className="mt-4 space-y-4">{reviews.map(review => <li key={review.id}><p className="text-sm font-medium">{review.display_name} · {review.rating}/5</p><p className="mt-1 text-xs text-muted-foreground">{t("verifiedPurchase")}</p><p className="mt-2 whitespace-pre-line break-words text-sm text-muted-foreground">{review.body}</p></li>)}</ul> : <p className="mt-3 text-xs text-muted-foreground">{t(reviews === null ? "reviewsUnavailable" : "noReviews")}</p>}</details>;
}
