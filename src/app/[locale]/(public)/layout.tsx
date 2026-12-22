import { setRequestLocale } from "next-intl/server";
import { StoreShell } from "@/components/store-shell";

// Header and footer live here, so they stay mounted across store navigations and loading states.
export default async function PublicLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <StoreShell>{children}</StoreShell>;
}
