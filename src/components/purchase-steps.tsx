import { useTranslations } from "next-intl";
import { cn } from "cn";
export function PurchaseSteps({ current }: { current: "cart" | "checkout" | "orders" }) {
  const t = useTranslations("CustomerFlow");
  const steps = ["cart", "checkout", "orders"] as const;
  return <nav aria-label={t("journey")} className="mt-5"><ol className="flex flex-wrap gap-4 text-xs sm:gap-8">{steps.map((step, index) => <li key={step} aria-current={step === current ? "step" : undefined} className={cn("flex items-center gap-2", step === current ? "font-medium text-foreground" : "text-muted-foreground")}><span className={cn("flex size-6 items-center justify-center rounded-full border", step === current ? "border-foreground bg-foreground text-background" : "border-border")}>{index + 1}</span>{t(step)}</li>)}</ol></nav>;
}
