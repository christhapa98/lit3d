import { setRequestLocale } from "next-intl/server";
import { Support } from "@/modules/support/support";

// Static HTML; saving store settings expires its cache tag at once.
export const revalidate = 300;

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <Support />;
}
