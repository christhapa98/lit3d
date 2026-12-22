import { setRequestLocale } from "next-intl/server";
import { Storefront } from "@/modules/storefront/storefront";

// Static HTML, rebuilt in the background at most every 2 minutes (ISR).
export const revalidate = 120;

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <Storefront />;
}
