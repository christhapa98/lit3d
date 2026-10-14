import { getTranslations } from "next-intl/server";
import { Box, ArrowUpRight } from "lucide-react";
import { Link } from "@/core/i18n/routing";
import { ThemeToggle } from "@/components/theme-toggle";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { AccountControl } from "@/components/account-control";
export async function StudioHeader() {
  const t = await getTranslations("Admin");
  return <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur"><div className="app-gutter w-full flex flex-wrap items-center justify-between gap-4 py-3">
    <div className="flex items-center gap-3"><span className="rounded-lg bg-foreground p-2 text-background"><Box aria-hidden="true" className="size-4" /></span><span className="text-lg font-semibold tracking-tight">Lit3D</span><span className="border-l border-border pl-3 text-sm text-muted-foreground">{t("workspace")}</span></div>
    <div className="flex items-center gap-2"><Link href="/" className="mr-3 inline-flex min-h-11 items-center gap-2 text-sm hover:underline">{t("storefront")}<ArrowUpRight aria-hidden="true" className="size-4" /></Link><LocaleSwitcher /><ThemeToggle /><AccountControl /></div>
  </div></header>;
}
