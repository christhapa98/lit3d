import { PageHeading } from "@/components/page-heading";
import { getTranslations } from "next-intl/server";
import { StoreShell } from "@/components/store-shell";
import { OrdersContent } from "@/modules/orders/components/orders-content";
export async function Orders({ id }: {
    id?: string;
}) {
    const t = await getTranslations("Store");
    return <StoreShell>
    <section className="app-gutter w-full py-12 print:p-0">
    {!id && <PageHeading title={t("yourOrders")} className="print:hidden" />}
    <OrdersContent id={id}/>
    </section>
    </StoreShell>;
}
