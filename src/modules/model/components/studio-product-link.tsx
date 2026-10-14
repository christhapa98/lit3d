import { useTranslations } from "next-intl";
import { Link } from "@/core/i18n/routing";
import { ShoppingBag } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "cn";
export function StudioProductLink({ sku }: { sku?: string }) {
  const t = useTranslations("Commerce");
  const store = useTranslations("Store");
  return <section className="border-t border-border pt-6"><h2 className="text-2xl font-medium">{t("products")}</h2><p id="studio-product-availability" className="mt-3 text-sm text-muted-foreground">{t(sku ? "chooseStudioProduct" : "noStudioProduct")}</p>{!sku && <Button disabled aria-describedby="studio-product-availability" className="mt-4 h-12 w-full"><ShoppingBag aria-hidden="true" />{t("addCart")}</Button>}<Link href={sku ? `/products#product-${sku}` : "/products"} className={cn(buttonVariants({ variant: sku ? "default" : "outline" }), "mt-4 h-11 w-full")}>{sku ? store("viewOrderingOptions") : t("products")}</Link></section>;
}
