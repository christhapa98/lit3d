import { setRequestLocale } from "next-intl/server";
import { Products } from "@/modules/products/products";
export default async function Page({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ q?: string; page?: string }> }) { const { locale } = await params; setRequestLocale(locale); const search = await searchParams; return <Products query={(search.q || "").slice(0, 120)} page={Math.max(1, Math.min(100, parseInt(search.page || "1", 10) || 1))} />; }
