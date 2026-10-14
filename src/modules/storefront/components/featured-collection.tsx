import { SourceState } from "@/components/source-state";
import { CollectionProduct } from "@/modules/storefront/components/collection-product";
import { CollectionSection } from "@/modules/storefront/components/collection-section";
import { getFeaturedModels } from "@/modules/storefront/data/get-featured-models";

export async function FeaturedCollection() {
  const models = await getFeaturedModels();
  return (
    <CollectionSection>
      {models === null ? <SourceState /> : models.length === 0 ? <SourceState empty /> : (
        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {models.map(model => <CollectionProduct key={model.id} model={model} />)}
        </div>
      )}
    </CollectionSection>
  );
}
