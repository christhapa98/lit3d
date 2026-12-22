"use client";
import { Box, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "cn";
import { CatalogImage } from "@/components/catalog-image";
import { Button } from "@/components/ui/button";
import { Link } from "@/core/i18n/routing";
import { money } from "@/core/commerce/pricing";
import type { CartItem } from "@/core/commerce/types";
import { QuantityStepper } from "@/modules/cart/components/quantity-stepper";
import { useRemoveItem } from "@/modules/cart/hooks/use-remove-item";
export function CartItemRow({ item, totalMinor, unitMinor, updating }: {
    item: CartItem;
    totalMinor?: number;
    unitMinor?: number;
    updating: boolean;
}) {
    const t = useTranslations("Store"), flow = useTranslations("CustomerFlow"), locale = useLocale(), remove = useRemoveItem();
    const href = `/models/${item.modelId}`;
    return <li className="flex gap-4 py-6">
        <div className="relative size-24 shrink-0 overflow-hidden rounded-lg bg-muted">{item.image ? <CatalogImage src={item.image} alt={item.title} sizes="96px" className="object-cover"/> : <Box className="absolute inset-0 m-auto size-8"/>}</div>
        <div className="min-w-0 flex-1">
            <div className="flex flex-col gap-2 sm:flex-row sm:justify-between sm:gap-6">
                <div className="min-w-0">
                    <Link href={href} className="text-sm font-medium">{item.title}</Link>
                    <p className="mt-1 text-xs text-muted-foreground">{item.profileTitle}{item.color ? ` · ${item.color}` : ""}{item.sku ? ` · ${item.sku}` : ""}</p>
                </div>
                <div className={cn("shrink-0 transition-opacity motion-reduce:transition-none sm:text-right", updating && "opacity-50")}>
                    <p className="text-sm font-semibold tabular-nums">{totalMinor !== undefined ? money(totalMinor, locale) : flow("priceAtReview")}</p>
                    {unitMinor !== undefined && item.quantity > 1 && <p className="mt-1 text-xs tabular-nums text-muted-foreground">{t("unitEstimate", { price: money(unitMinor, locale) })}</p>}
                </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
                <QuantityStepper itemKey={item.key} name={item.title} value={item.quantity} />
                <Button variant="ghost" size="icon" className="size-11" onClick={() => remove(item)} aria-label={t("remove", { name: item.title })}>
                    <Trash2 className="size-4"/>
                </Button>
                <Link href={href} className="inline-flex min-h-11 items-center text-xs underline underline-offset-4">{flow("editProfile")}</Link>
            </div>
        </div>
    </li>;
}
