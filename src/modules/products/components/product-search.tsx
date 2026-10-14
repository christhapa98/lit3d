import { getLocale, getTranslations } from "next-intl/server";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
export async function ProductSearch({ query }: { query: string }) {
  const t = await getTranslations("Commerce"), locale = await getLocale();
  return <form action={`/${locale}/products`} method="get" className="mt-6 flex w-full gap-3"><Label htmlFor="product-search" className="sr-only">{t("searchProducts")}</Label><Input id="product-search" type="search" name="q" maxLength={120} defaultValue={query} placeholder={t("searchProducts")} className="h-11" /><Button type="submit" variant="outline" className="h-11">{t("search")}</Button></form>;
}
