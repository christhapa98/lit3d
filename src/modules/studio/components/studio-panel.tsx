import { cn } from "cn";
interface StudioPanelProps { title: string; description?: string; action?: React.ReactNode; className?: string; children: React.ReactNode }
export function StudioPanel({ title, description, action, className, children }: StudioPanelProps) {
  return <section className={cn("rounded-xl border border-border bg-card", className)}>
    <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5">
      <div className="min-w-0">
        <h3 className="text-sm font-semibold tracking-tight">{title}</h3>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
    <div className="p-5">{children}</div>
  </section>;
}
