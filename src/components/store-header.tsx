import { Box } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/core/i18n/routing";
import { CartLink } from "@/components/cart-link";
import { AccountControl } from "@/components/account-control";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import { StoreNavigation } from "@/components/store-navigation";
import { MobileMenu } from "@/components/mobile-menu";

export async function StoreHeader() {
  const t = await getTranslations("Store");
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur print:hidden">
      <div className="app-gutter flex h-18 w-full items-center justify-between gap-3">
        <Link href="/" className="flex min-h-11 items-center gap-2 text-xl font-semibold tracking-tight">
          <Box className="size-7" strokeWidth={1.5} />{t("brand")}
        </Link>
        <StoreNavigation />
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 xl:flex">
            <LocaleSwitcher />
            <ThemeToggle />
          </div>
          <AccountControl />
          <CartLink />
          <MobileMenu><StoreNavigation mobile /></MobileMenu>
        </div>
      </div>
    </header>
  );
}
