import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "@/core/i18n/routing";

export async function CollectionSection({ children }: { children: ReactNode }) {
  const t = await getTranslations("Storefront");
  return (
    <section aria-labelledby="featured-title" className="bg-muted/35 py-10 md:py-14">
      <div className="app-gutter w-full">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 md:mb-8">
          <div>
            <h2 id="featured-title" className="text-2xl font-medium tracking-[-0.035em] md:text-3xl">{t("featuredTitle")}</h2>
            <p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground">{t("featuredText")}</p>
          </div>
          <Link href="/shop?q=organizer&sort=downloadCount" className="inline-flex min-h-11 items-center gap-3 text-sm underline underline-offset-4 decoration-border hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-ring">
            {t("viewCollection")}<ArrowRight className="size-4" />
          </Link>
        </div>
        {children}
        <div className="mt-10 flex justify-center">
          <Button variant="outline" nativeButton={false} render={<Link href="/shop" />} className="h-11 rounded-full px-6 motion-reduce:transition-none">
            {t("browseModels")}<ArrowRight className="ml-2 size-4" />
          </Button>
        </div>
      </div>
    </section>
  );
}
