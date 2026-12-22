import { useTranslations } from "next-intl";
import { cn } from "cn";
import { Link } from "@/core/i18n/routing";

const steps = ["cart", "checkout", "orders"] as const;

export function PurchaseSteps({ current }: { current: (typeof steps)[number] }) {
  const t = useTranslations("CustomerFlow");
  return <nav aria-label={t("journey")} className="mt-5">
    <ol className="flex flex-wrap gap-4 text-xs sm:gap-8">{steps.map((step, index) => {
      const active = step === current;
      const label = <><span className={cn("flex size-6 items-center justify-center rounded-full border", active ? "border-foreground bg-foreground text-background" : "border-border")}>{index + 1}</span>{t(step)}</>;
      return <li key={step} aria-current={active ? "step" : undefined} className={cn("flex min-h-11 items-center gap-2", active ? "font-medium text-foreground" : "text-muted-foreground")}>
        {step === "cart" && current === "checkout" ? <Link href="/cart" className="flex min-h-11 items-center gap-2 underline-offset-4 hover:text-foreground hover:underline">{label}</Link> : label}
      </li>;
    })}</ol>
  </nav>;
}
