"use client";
import { useTranslations } from "next-intl";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { errorCode } from "@/core/commerce/client-error";
import { useProductReview } from "@/modules/orders/hooks/use-product-review";
export function ProductReviewForm({ orderId, sku }: { orderId: string; sku: string }) {
  const errors = useTranslations("CommerceErrors"), t = useTranslations("Commerce"), review = useProductReview(orderId, sku);
  return <details className="mt-4 rounded-lg border border-border p-4"><summary className="cursor-pointer text-sm font-medium">{t("reviewProduct", { sku })}</summary><p className="mt-3 text-xs text-muted-foreground">{t("reviewPublic")}</p>
    {review.mutation.isSuccess ? <p role="status" className="mt-3 text-sm">{t("reviewSaved")}</p> : <div className="mt-4 space-y-3"><Label htmlFor={`review-name-${sku}`}>{t("displayName")}</Label><Input id={`review-name-${sku}`} maxLength={50} value={review.displayName} onChange={event => review.setDisplayName(event.target.value)} /><Label htmlFor={`review-rating-${sku}`}>{t("rating")}</Label><Input id={`review-rating-${sku}`} type="number" min={1} max={5} value={review.rating} onChange={event => review.setRating(Number(event.target.value))} /><Label htmlFor={`review-body-${sku}`}>{t("yourReview")}</Label><Textarea id={`review-body-${sku}`} maxLength={2000} value={review.body} onChange={event => review.setBody(event.target.value)} /><Button disabled={!review.displayName.trim() || review.body.trim().length < 10 || !Number.isInteger(review.rating) || review.rating < 1 || review.rating > 5 || review.mutation.isPending} onClick={() => review.mutation.mutate()} className="h-11">{t("publishReview")}</Button>{review.mutation.isError && <p role="alert" className="text-sm text-destructive">{errors(errorCode(review.mutation.error))}</p>}</div>}
  </details>;
}
