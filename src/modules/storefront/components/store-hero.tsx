import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { Link } from "@/core/i18n/routing";

export async function StoreHero() {
  const t = await getTranslations("Storefront");
  return (
    <section className="app-gutter grid w-full gap-6 pt-6 pb-8 md:pt-8 md:pb-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-12">
      <div>
        <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{t("heroLabel")}</p>
        <h1 className="whitespace-pre-line font-medium leading-[1.04] tracking-[-0.05em] text-foreground text-[clamp(2.25rem,4vw,4.25rem)]">
          {t("heroTitle")}
        </h1>
        <p className="mt-5 max-w-md text-base leading-7 text-muted-foreground">{t("heroText")}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button nativeButton={false} render={<Link href="/shop" />} className="h-12 rounded-full px-6 motion-reduce:transition-none">
            {t("browseModels")}<ArrowRight className="ml-2 size-4" />
          </Button>
          <Link href="/#process" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4 decoration-border hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-ring">
            {t("orderingLink")}
          </Link>
        </div>
      </div>
      <div className="relative aspect-[2/1] overflow-hidden rounded-xl bg-muted sm:aspect-[5/2] lg:aspect-[16/9] lg:max-h-[380px]">
        <Image src="/print-studio-still-life.webp" alt={t("heroImageAlt")} fill preload
          sizes="(min-width: 1280px) calc((100vw - 160px) * 0.5), (min-width: 1024px) calc((100vw - 128px) * 0.5), (min-width: 768px) calc(100vw - 64px), calc(100vw - 40px)" className="object-cover" />
      </div>
    </section>
  );
}
