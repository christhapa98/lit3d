import { cn } from "cn";
import { Building2, Boxes, Calculator, Truck, ShieldCheck, Power } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
export type SetupSection = "business" | "products" | "pricing" | "delivery" | "policies" | "launch";
const items = [{ key: "business", icon: Building2 }, { key: "products", icon: Boxes }, { key: "pricing", icon: Calculator }, { key: "delivery", icon: Truck }, { key: "policies", icon: ShieldCheck }, { key: "launch", icon: Power }] as const;
export function SetupNavigation({ section, onSection }: { section: SetupSection; onSection: (value: SetupSection) => void }) {
  const t = useTranslations("Admin");
  return <nav aria-label={t("setupNavigation")} className="flex gap-1 overflow-x-auto border-b border-border scrollbar-none">{items.map(({ key, icon: Icon }) => <Button key={key} type="button" variant="ghost" aria-current={section === key ? "page" : undefined} onClick={() => onSection(key)} className={cn("h-11 gap-2 rounded-none border-0 border-b-2 border-transparent px-3 focus-visible:ring-inset", section === key ? "border-foreground" : "text-muted-foreground")}><Icon aria-hidden="true" />{t(key)}</Button>)}</nav>;
}
