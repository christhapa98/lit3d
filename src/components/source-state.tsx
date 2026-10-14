import { CloudOff, Search, ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { Link } from "@/core/i18n/routing";
export async function SourceState({ empty = false, retryHref = "/shop" }: {
    empty?: boolean;
    retryHref?: string;
}) {
    const t = await getTranslations("Store");
    return <div className="border-y border-border px-6 py-16 text-center">
    {empty ? <Search className="mx-auto mb-4 size-7 text-muted-foreground" /> : <CloudOff className="mx-auto mb-4 size-7 text-muted-foreground" strokeWidth={1.5} />}
    <h3 className="font-medium">{t(empty ? "emptyTitle" : "sourceError")}</h3>
    <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{t(empty ? "emptyText" : "sourceErrorText")}</p>
    <Button variant="outline" nativeButton={false} render={<Link href={empty ? "/shop" : retryHref}/>} className="mt-6 h-11">{t(empty ? "resetFilters" : "tryAgain")}<ArrowUpRight />
    </Button>
    {!empty && <Link href="/products" className="ml-4 inline-flex min-h-11 items-center text-sm underline underline-offset-4">{t("buyProducts")}</Link>}
    </div>;
}
