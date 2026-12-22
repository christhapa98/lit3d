"use client";

import type { ReactNode } from "react";
import type { PrintOrderModel, Pricing } from "@/core/commerce/types";
import { useProfileBrowser } from "@/modules/model/hooks/use-profile-browser";
import { PrintFileBrowser } from "@/modules/model/components/print-file-browser";
import { StudioProductLink } from "@/modules/model/components/studio-product-link";
import { PrintOptions } from "@/modules/model/components/print-options";

export function ModelWorkspace({ model, pricing, approved, commerceEnabled, sku, children }: {
  model: PrintOrderModel;
  pricing?: Pricing;
  approved: boolean;
  commerceEnabled?: boolean;
  sku?: string;
  children?: ReactNode;
}) {
  const browser = useProfileBrowser(model.profiles, model.defaultProfileId);
  const order = commerceEnabled && sku ? <StudioProductLink sku={sku} /> : (
    <PrintOptions model={model} pricing={pricing} approved={approved} leadDays={pricing?.leadDays} selectedProfileId={browser.selectedId} onProfileChange={browser.select} />
  );
  return (
    <div className="space-y-12 md:space-y-16">
      {children ? <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_400px] xl:gap-16">
        <div className="min-w-0">{children}</div>
        <aside className="lg:store-enter motion-safe:lg:[animation-delay:80ms] min-w-0 lg:sticky lg:top-28">{order}</aside>
      </div> : order}
      <PrintFileBrowser browser={browser} total={model.profiles.length} />
    </div>
  );
}
