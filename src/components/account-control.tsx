"use client";
import { useTranslations } from "next-intl";
import { UserRound } from "lucide-react";
import { Link } from "@/core/i18n/routing";
import { Button } from "@/components/ui/button";
export function AccountControl() {
  const t = useTranslations("Store");
  return <Button variant="ghost" nativeButton={false} render={<Link href="/account" />} className="h-11 rounded-md" aria-label={t("account")}><UserRound className="size-4" /><span className="hidden md:inline">{t("account")}</span></Button>;
}
