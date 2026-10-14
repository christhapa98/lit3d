import { ChevronDown } from "lucide-react";
import { getTranslations } from "next-intl/server";

const questions = ["printer", "price", "approval", "pickup"] as const;

export async function OrderingFaq() {
  const t = await getTranslations("Storefront");
  return (
    <section className="app-gutter w-full  pb-8 md:pb-12">
      <div className="grid gap-8 border-t border-border pt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <h2 className="mb-8 text-3xl font-medium tracking-[-0.035em]">{t("faqTitle")}</h2>
        <div className="min-w-0">
          {questions.map(question => (
            <details key={question} className="group border-b border-border py-2">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-3 text-base font-medium focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                {t(`${question}Question`)}
                <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none" />
              </summary>
              <p className="max-w-2xl pb-5 pr-4 text-sm leading-7 text-muted-foreground">{t(`${question}Answer`)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
