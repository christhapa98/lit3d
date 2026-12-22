import { getTranslations } from "next-intl/server";
import { SourceState } from "@/components/source-state";
import { Link } from "@/core/i18n/routing";
import { getModel } from "@/core/commerce/makerworld";
import { isOfferAvailable } from "@/core/commerce/storefront-settings";
import { withStudioProfiles } from "@/core/commerce/studio-profiles";
import { getSettings } from "@/core/commerce/settings";
import { ModelGallery } from "@/modules/model/components/model-gallery";
import { ModelHeader } from "@/modules/model/components/model-header";
import { ModelWorkspace } from "@/modules/model/components/model-workspace";
import { BuildChecklist } from "@/modules/model/components/build-checklist";
import { RichDescription } from "@/modules/model/components/rich-description";
export async function Model({ id }: { id: string }) {
  const t = await getTranslations("Store");
  const [source, settings] = await Promise.all([getModel(id).catch(() => null), getSettings().catch(() => null)]);
  const model = source && withStudioProfiles(source, settings);
  return <div className="pb-28 lg:pb-0"><div className="app-gutter w-full py-6 md:py-8">
    <Link href="/shop" className="inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground">← {t("backModels")}</Link>
    {!model ? <div className="mt-8"><SourceState retryHref={`/models/${id}`} /></div> : <>
      <ModelHeader model={model} />
      <ModelWorkspace model={{ id: model.id, title: model.title, image: model.image, profiles: model.profiles, sourceUrl: model.sourceUrl, defaultProfileId: model.defaultProfileId }} commerceEnabled={!!settings?.commerce?.enabled} sku={settings?.commerce?.offers.find(offer => offer.modelId === id && isOfferAvailable(offer, settings.approvedModelIds))?.sku} pricing={settings?.pricing} approved={true}>
        <ModelGallery images={model.images} title={model.title} />
      </ModelWorkspace>
      <section id="description" aria-labelledby="description-heading" className="mt-12 scroll-mt-28 border-t border-border pt-8 md:mt-16">
        <h2 id="description-heading" className="mb-6 text-2xl font-medium tracking-tight md:text-3xl">{t("descriptionTab")}</h2>
        <RichDescription content={model.descriptionContent} fallback={model.description || t("noDescription")} />
      </section>
      {!!model.buildParts?.length && <div className="mt-16">
        <BuildChecklist modelId={model.id} parts={model.buildParts} title={model.title} />
      </div>}
    </>}
  </div></div>;
}
