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
    <section aria-labelledby="collections-title" className="app-gutter w-full pt-12 md:pt-16">
      <h2 id="collections-title" className="mb-4 text-sm text-muted-foreground">{t("collectionsTitle")}</h2>
      <nav aria-label={t("collectionsTitle")} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {collections.map(collection => (
          <Link key={collection.id} href={`/shop?q=${encodeURIComponent(collection.query)}`}
            className="group rounded-xl border border-border p-4 transition-colors hover:border-foreground/30 hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-medium tracking-tight md:text-base">{t(`${collection.id}Title`)}</h3>
              <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground motion-reduce:transition-none" />
            </div>
            <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">{t(`${collection.id}Text`)}</p>
          </Link>
        ))}
      </nav>
    </section>
  );
}
