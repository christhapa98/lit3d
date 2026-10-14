import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/core/i18n/routing";

const collections = [
  { id: "desk", query: "desk organizer" },
  { id: "home", query: "home" },
  { id: "tools", query: "tool" },
  { id: "play", query: "fidget" },
] as const;

export async function CollectionNavigation() {
  const t = await getTranslations("Storefront");
  return (
    <section aria-labelledby="collections-title" className="app-gutter w-full pb-20 md:pb-28">
      <h2 id="collections-title" className="mb-8 text-sm text-muted-foreground">{t("collectionsTitle")}</h2>
      <nav aria-label={t("collectionsTitle")} className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
        {collections.map(collection => (
          <Link key={collection.id} href={`/shop?q=${encodeURIComponent(collection.query)}`} className="group border-t border-border pt-5 focus-visible:outline-2 focus-visible:outline-ring">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xl font-medium tracking-tight">{t(`${collection.id}Title`)}</h3>
              <ArrowUpRight className="size-5 text-muted-foreground transition-colors group-hover:text-foreground motion-reduce:transition-none" />
            </div>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{t(`${collection.id}Text`)}</p>
          </Link>
        ))}
      </nav>
    </section>
  );
}
