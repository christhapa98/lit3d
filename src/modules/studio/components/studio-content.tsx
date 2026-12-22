"use client";
import { useTranslations } from "next-intl";
import { errorCode } from "@/core/commerce/client-error";
import { useSectionScroll } from "@/modules/studio/hooks/use-section-scroll";
import { useStudio } from "@/modules/studio/hooks/use-studio";
import { useStudioStore } from "@/modules/studio/store/studio-slice";
import { SalesStatus } from "@/modules/studio/components/sales-status";
import { StudioNavigation } from "@/modules/studio/components/studio-navigation";
import { StudioSections } from "@/modules/studio/components/studio-sections";
import { StudioSkeleton } from "@/modules/studio/components/studio-skeleton";
export function StudioContent() {
  const section = useStudioStore(state => state.section), setSection = useStudioStore(state => state.setSection);
  const t = useTranslations("Admin"), errors = useTranslations("CommerceErrors"), studio = useStudio();
  useSectionScroll(section);
  if (studio.query.isPending) return <StudioSkeleton />;
  if (studio.query.error) return <p role="alert" className="app-gutter py-8 text-sm text-muted-foreground">{errors(errorCode(studio.query.error))}</p>;
  if (!studio.query.data) return null;
  const enabled = !!studio.query.data.settings?.commerce?.enabled;
  const reviewCount = studio.latest.data?.orders.filter(order => order.status === "received").length;
  return <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start">
    <StudioNavigation section={section} onSection={setSection} reviewCount={reviewCount}><SalesStatus enabled={enabled} /></StudioNavigation>
    <div className="app-gutter min-w-0 py-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-3xl font-semibold tracking-tight">{t(section)}</h2><p className="mt-1 text-sm text-muted-foreground">{t(`${section}Help`)}</p></div><div className="lg:hidden"><SalesStatus enabled={enabled} /></div></div>
      <StudioSections section={section} studio={studio} snapshot={studio.query.data} />
    </div>
  </div>;
}
