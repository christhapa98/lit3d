import { PageHeading } from "@/components/page-heading";
import { connection } from "next/server";
import { getTranslations } from "next-intl/server";
import { StoreShell } from "@/components/store-shell";
import { getSettings } from "@/core/commerce/settings";
export async function Support() {
  await connection();
  const t = await getTranslations("Commerce");
  const settings = await getSettings().catch(() => null), commerce = settings?.commerce;
  return <StoreShell><section className="app-gutter w-full py-12">
    <PageHeading title={t("support")} />
    {settings && <div className="mt-6 space-y-3 text-sm"><a href={`mailto:${settings.business.email}`} className="inline-flex min-h-11 items-center underline">{settings.business.email}</a><p className="whitespace-pre-line">{settings.business.address}</p>{commerce?.supportPhone && <a href={`tel:${commerce.supportPhone.replace(/[^+\d]/g, "")}`} className="inline-flex min-h-11 items-center underline">{commerce.supportPhone}</a>}</div>}
    {commerce ? <div className="mt-12 grid items-start gap-x-16 gap-y-10 lg:grid-cols-2 xl:grid-cols-3">{([[commerce.paymentMethod === 'cash_delivery' ? 'deliveryInstructions' : 'pickupInstructions', commerce.paymentMethod === 'cash_delivery' ? 'homeDelivery' : 'pickup'], ['paymentInstructions', 'payment'], ['cancellationPolicy', 'cancellations'], ['returnsPolicy', 'returns'], ['privacyPolicy', 'privacy']] as const).map(([key, label]) => <section key={key} id={label} className="scroll-mt-24 border-t border-border pt-6"><h2 className="text-xl font-medium">{t(label)}</h2><p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{commerce[key]}</p></section>)}</div> : <p className="mt-8 text-muted-foreground">{t("policiesPending")}</p>}
  </section></StoreShell>;
}
