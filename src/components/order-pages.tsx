"use client";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
export function OrderPages({ page, hasNext, onPage, pending }: { page: number; hasNext: boolean; onPage: (page: number) => void; pending: boolean }) {
  const t = useTranslations("Commerce");
  return <nav aria-label={t("orderPages")} className="mt-6 flex flex-wrap items-center gap-4"><Button variant="outline" disabled={page === 1 || pending} onClick={() => onPage(page - 1)}>{t("previousOrders")}</Button><span className="text-sm">{t("orderPage", { page })}</span><Button variant="outline" disabled={!hasNext || pending} onClick={() => onPage(page + 1)}>{t("nextOrders")}</Button></nav>;
}
