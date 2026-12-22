import { cn } from "cn";
import { ArrowRight } from "lucide-react";
export function OverviewMetric({ label, value, hint, onOpen, className }: { label: string; value: string; hint: string; onOpen?: () => void; className?: string }) {
  const content = <>
    <span className="flex w-full items-center justify-between text-sm text-muted-foreground">{label}{onOpen && <ArrowRight aria-hidden="true" className="size-4 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />}</span>
    <span className="mt-3 block text-3xl font-semibold tracking-tight">{value}</span>
    <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>
  </>;
  if (!onOpen) return <div className="h-full bg-card p-5">{content}</div>;
  return <button type="button" onClick={onOpen} className={cn("group flex h-full flex-col bg-card p-5 text-left transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset", className)}>{content}</button>;
}
