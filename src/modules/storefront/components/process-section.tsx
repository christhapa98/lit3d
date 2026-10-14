import { getTranslations } from "next-intl/server";
import { Check } from "lucide-react";

const steps = ["choose", "review", "collect"] as const;

export async function ProcessSection() {
  const t = await getTranslations("Storefront");
  return (
    <section id="process" className="app-gutter w-full grid scroll-mt-28 gap-10 py-20 md:py-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
      <div>
        <h2 className="max-w-sm text-4xl font-medium leading-[1.12] tracking-[-0.04em] md:text-5xl">{t("processTitle")}</h2>
        <p className="mt-6 max-w-sm text-base leading-7 text-muted-foreground">{t("processText")}</p>
        <p className="mt-8 inline-flex items-start gap-2 text-sm">
          <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0" />{t("paymentNote")}
        </p>
      </div>
      <ol className="grid gap-8 xl:grid-cols-3">
        {steps.map(step => (
          <li key={step} className="border-t border-border pt-6">
            <h3 className="text-xl font-medium tracking-tight">{t(`${step}Title`)}</h3>
            <p className="mt-3 max-w-lg text-sm leading-7 text-muted-foreground">{t(`${step}Text`)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
