import { getTranslations } from "next-intl/server";
import { Link } from "@/core/i18n/routing";
import { Box } from "lucide-react";
export async function StoreFooter() {
    const commerce = await getTranslations("Commerce");
    const t = await getTranslations("Store");
    return <footer className="mt-16 border-t border-border bg-muted/40 print:hidden">
    <div className="app-gutter w-full flex flex-col justify-between gap-10 py-12 md:flex-row">
    <div>
    <Link href="/" className="flex items-center gap-2 text-lg font-semibold">
    <Box className="size-5"/>{t("brand")}</Link>
    <p className="mt-3 max-w-sm text-sm text-muted-foreground">{t("footerText")}</p>
    </div>
    <div className="grid grid-cols-2 gap-x-10 gap-y-4 text-sm sm:grid-cols-3">
    <Link href="/products">{commerce("products")}</Link>
    <Link href="/support">{commerce("support")}</Link>
    <Link href="/shop">{t("explore")}</Link>
    <Link href="/orders">{t("orders")}</Link>
    </div>
    </div>
    <div className="app-gutter w-full  pb-6 text-xs text-muted-foreground">{t("footerNote")}</div>
    </footer>;
}
