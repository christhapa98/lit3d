import { PageHeading } from "@/components/page-heading";
import { PurchaseSteps } from "@/components/purchase-steps";
import { getTranslations } from "next-intl/server";
import { StoreShell } from "@/components/store-shell";
import { CheckoutContent } from "@/modules/checkout/components/checkout-content";
import { Link } from "@/core/i18n/routing";
import { auth } from "@/core/auth";
export async function Checkout() {
    const t = await getTranslations("Store"), session = await auth();
    return <StoreShell>
    <section className="app-gutter w-full py-12">
    <PageHeading title={t("checkout")} />
    <PurchaseSteps current="checkout" />
    <p className="mt-4 text-sm text-muted-foreground">{t(session?.user ? "checkoutSignedInText" : "checkoutText")} {!session?.user && <Link href="/login" className="underline">{t("signIn")}</Link>}
    </p>
    {session?.user ? <CheckoutContent /> : null}
    </section>
    </StoreShell>;
}
