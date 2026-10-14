import { PageHeading } from "@/components/page-heading";
import { PurchaseSteps } from "@/components/purchase-steps";
import { getTranslations } from "next-intl/server";
import { StoreShell } from "@/components/store-shell";
import { CartContent } from "@/modules/cart/components/cart-content";
export async function Cart() {
    const t = await getTranslations("Store");
    return <StoreShell>
    <section className="app-gutter w-full py-12">
    <PageHeading title={t("yourCart")} />
    <PurchaseSteps current="cart" />
    <CartContent />
    </section>
    </StoreShell>;
}
