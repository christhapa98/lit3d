import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { cn } from "cn";
import { getLocale, getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { Link } from "@/core/i18n/routing";

export async function StoreHero() {
  const [t, locale] = await Promise.all([getTranslations("Storefront"), getLocale()]);
  return (
    <section className="app-gutter grid w-full gap-8 py-8 md:py-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-16">
      <div className="py-4 lg:py-8">
        <p className="mb-7 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{t("heroLabel")}</p>
        <h1 className={cn("whitespace-pre-line font-medium leading-[1.02] tracking-[-0.055em] text-foreground",
          locale === "ja" ? "text-[clamp(2rem,4.5vw,4rem)]" : "text-[clamp(2.5rem,5vw,6rem)]")}>
          {t("heroTitle")}
        </h1>
        <p className="mt-7 max-w-sm text-base leading-7 text-muted-foreground">{t("heroText")}</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button nativeButton={false} render={<Link href="/shop" />} className="h-12 rounded-full px-6 motion-reduce:transition-none">
            {t("browseModels")}<ArrowRight className="ml-2 size-4" />
          </Button>
          <Link href="/#process" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4 decoration-border hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-ring">
            {t("orderingLink")}
          </Link>
        </div>
      </div>
      <div className="relative aspect-[5/4] overflow-hidden bg-muted lg:aspect-[6/5] lg:max-h-[680px]">
        <Image src="/print-studio-still-life.webp" alt={t("heroImageAlt")} fill preload
          sizes="(min-width: 1280px) calc((100vw - 160px) * 0.55), (min-width: 1024px) calc((100vw - 128px) * 0.55), (min-width: 768px) calc(100vw - 64px), calc(100vw - 40px)" className="object-cover" />
      </div>
    </section>
  );
}
