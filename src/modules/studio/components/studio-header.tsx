import { getTranslations } from "next-intl/server";
import { Box, ArrowUpRight } from "lucide-react";
import { Link } from "@/core/i18n/routing";
import { ThemeToggle } from "@/components/theme-toggle";
import { AccountControl } from "@/components/account-control";
export async function StudioHeader() {
  const t = await getTranslations("Admin");
  return <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-4 border-b border-border bg-background px-5">
    <div className="flex items-center gap-3"><span className="rounded-md bg-foreground p-1.5 text-background"><Box aria-hidden="true" className="size-4" /></span><span className="font-semibold tracking-tight">Lit3D</span><span aria-hidden="true" className="text-border">/</span><span className="text-sm text-muted-foreground">{t("workspace")}</span></div>
    <div className="flex items-center gap-1"><Link href="/" aria-label={t("storefront")} className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-md px-3 text-sm text-muted-foreground hover:text-foreground"><span className="hidden sm:inline">{t("storefront")}</span><ArrowUpRight aria-hidden="true" className="size-4" /></Link><ThemeToggle /><AccountControl /></div>
  </header>;
}
