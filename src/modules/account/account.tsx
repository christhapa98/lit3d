import { PageHeading } from "@/components/page-heading";
import { getTranslations } from "next-intl/server";
import { auth } from "@/core/auth";
import { StoreShell } from "@/components/store-shell";
import { Link } from "@/core/i18n/routing";
import { AccountContent } from "@/modules/account/components/account-content";
export async function Account() {
  const t = await getTranslations("CustomerFlow"), session = await auth();
  return <StoreShell><section className="app-gutter w-full py-12"><PageHeading title={t("account")} />{session?.user ? <AccountContent /> : <Link href="/login" className="mt-6 inline-flex min-h-11 items-center underline">{t("signInAccount")}</Link>}</section></StoreShell>;
}
