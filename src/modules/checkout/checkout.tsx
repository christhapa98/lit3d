import { PageHeading } from "@/components/page-heading";
import { PurchaseSteps } from "@/components/purchase-steps";
import { getTranslations } from "next-intl/server";
import { CheckoutContent } from "@/modules/checkout/components/checkout-content";
import { CheckoutSignIn } from "@/modules/checkout/components/checkout-sign-in";
import { auth } from "@/core/auth";
export async function Checkout() {
    const t = await getTranslations("Store"), session = await auth();
    return <section className="app-gutter w-full py-12">
    <PageHeading title={t("checkout")} />
    <PurchaseSteps current="checkout" />
    {session?.user ? <>
        <p className="mt-4 text-sm text-muted-foreground">{t("checkoutSignedInText")}</p>
        <CheckoutContent />
    </> : <CheckoutSignIn />}
    </section>;
}
