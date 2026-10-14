import { getTranslations } from "next-intl/server";
import { StudioHeader } from "@/modules/studio/components/studio-header";
import { StudioContent } from "@/modules/studio/components/studio-content";
import { requireAdmin } from "@/core/commerce/admin-service";
export async function Studio() {
    const t = await getTranslations("Store"), errors = await getTranslations("CommerceErrors");
    const accessError = await requireAdmin().then(() => null).catch(error => error instanceof Error && ["SETUP_REQUIRED", "UNAUTHORIZED", "ADMIN_REQUIRED"].includes(error.message) ? error.message : "UNAVAILABLE");
    return <div className="min-h-dvh bg-background"><StudioHeader />
    <section className="app-gutter w-full py-6">
    <h1 className="text-sm font-medium tracking-tight">{t("adminTitle")}</h1>
    <p className="sr-only">{t("adminText")}</p>
    {!accessError ? <StudioContent /> : <p role="alert" className="mt-8 text-sm text-muted-foreground">{errors(accessError)}</p>}
    </section>
    </div>;
}
