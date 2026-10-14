import { Building2, Boxes, Calculator, Truck, ShieldCheck, Power } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
export type SetupSection = "business" | "products" | "pricing" | "delivery" | "policies" | "launch";
export function SetupNavigation({ section, onSection }: { section: SetupSection; onSection: (value: SetupSection) => void }) {
  const t = useTranslations("Admin");
  const items = [{ key: "business", icon: Building2 }, { key: "products", icon: Boxes }, { key: "pricing", icon: Calculator }, { key: "delivery", icon: Truck }, { key: "policies", icon: ShieldCheck }, { key: "launch", icon: Power }] as const;
  return <nav aria-label={t("setupNavigation")} className="flex gap-1 overflow-x-auto border-b border-border pb-3">{items.map(({ key, icon: Icon }) => <Button key={key} type="button" variant={section === key ? "secondary" : "ghost"} aria-current={section === key ? "page" : undefined} onClick={() => onSection(key)} className="h-10 gap-2 rounded-md px-3 text-xs"><Icon aria-hidden="true" />{t(key)}</Button>)}</nav>;
}
