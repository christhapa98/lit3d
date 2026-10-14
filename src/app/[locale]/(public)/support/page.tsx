import { setRequestLocale } from "next-intl/server";
import { Support } from "@/modules/support/support";
export default async function Page({ params }: { params: Promise<{ locale: string }> }) { const { locale } = await params; setRequestLocale(locale); return <Support />; }
