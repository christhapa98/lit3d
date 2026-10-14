import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { Link } from "@/core/i18n/routing";

export async function CollectionSection({ children }: { children: ReactNode }) {
  const t = await getTranslations("Storefront");
  return (
    <section className="bg-muted/35 py-14 md:py-20">
      <div className="app-gutter w-full">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <h2 className="text-3xl font-medium tracking-[-0.035em] md:text-4xl">{t("featuredTitle")}</h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">{t("featuredText")}</p>
          </div>
          <Link href="/shop?q=organizer&sort=downloadCount" className="inline-flex min-h-11 items-center gap-3 text-sm underline underline-offset-4 decoration-border hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-ring">
            {t("viewCollection")}<ArrowRight className="size-4" />
          </Link>
        </div>
        {children}
      </div>
    </section>
  );
}
