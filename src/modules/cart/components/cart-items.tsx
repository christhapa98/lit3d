"use client";
import { CatalogImage } from "@/components/catalog-image";
import { Trash2, Box } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCartQuote } from "@/core/hooks/use-cart-quote";
import { money } from "@/core/commerce/pricing";
import { Link } from "@/core/i18n/routing";
import { useCartStore } from "@/core/commerce/cart-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
export function CartItems() {
    const flow = useTranslations("CustomerFlow"), locale = useLocale(), quote = useCartQuote();
    const t = useTranslations("Store"), items = useCartStore(s => s.items), remove = useCartStore(s => s.remove), quantity = useCartStore(s => s.quantity);
    return <div className="divide-y divide-border">{items.map(item => <article key={item.key} className="flex gap-4 py-6">
        <div className="relative size-24 shrink-0 overflow-hidden rounded-lg bg-muted">{item.image ? <CatalogImage src={item.image} alt={item.title} sizes="96px" className="object-cover"/> : <Box className="absolute inset-0 m-auto size-8"/>}</div>
        <div className="min-w-0 flex-1">
        <Link href={`/models/${item.modelId}`} className="text-sm font-medium">{item.title}</Link>
        <p className="mt-1 text-xs text-muted-foreground">{item.profileTitle}{item.color ? ` · ${item.color}` : ""}{item.sku ? ` · ${item.sku}` : ""}</p>
        <p className="mt-3 text-sm font-semibold">{quote.data?.items.find(line => line.key === item.key) ? money(quote.data.items.find(line => line.key === item.key)!.totalMinor, locale) : flow("priceAtReview")}</p>
        <Link href={`/models/${item.modelId}`} className="mt-2 inline-flex min-h-11 items-center text-xs underline underline-offset-4">{flow("editProfile")}</Link>
        <div className="mt-3 flex items-center gap-3">
        <label className="flex items-center gap-2 text-xs text-muted-foreground">{t("quantity")}<Input aria-label={t("quantityFor", { name: item.title })} type="number" min={1} max={20} value={item.quantity} onChange={e => quantity(item.key, Number(e.target.value))} className="h-11 w-20"/>
        </label>
        <Button variant="ghost" size="icon" className="size-11" onClick={() => remove(item.key)} aria-label={t("remove", { name: item.title })}>
        <Trash2 className="size-4"/>
        </Button>
        </div>
        </div>
        </article>)}</div>;
}
