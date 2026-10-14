import { getTranslations } from "next-intl/server";
import { cn } from "cn";
import { Link } from "@/core/i18n/routing";

export async function StoreNavigation({ mobile = false }: { mobile?: boolean }) {
  const t = await getTranslations("Store");
  const links = [
    { href: "/products", label: "buyProducts" },
    { href: "/shop", label: "explore" },
    { href: "/#process", label: "howItWorks" },
    { href: "/orders", label: "orders" },
    ...(mobile ? [{ href: "/account", label: "account" }] : []),
  ];
  return (
    <nav aria-label={t("navigation")} className={cn("text-sm text-muted-foreground", mobile ? "flex flex-col gap-1" : "hidden items-center gap-3 xl:flex")}>
      {links.map(link => (
        <Link key={link.href} href={link.href} className="flex min-h-11 items-center whitespace-nowrap rounded-md px-3 hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">
          {t(link.label)}
        </Link>
      ))}
    </nav>
  );
}
