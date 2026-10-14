import type { ReactNode } from "react";
import { cn } from "cn";

export function PageHeading({ title, children, className }: {
  title: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("store-enter border-b border-border pb-8 md:pb-10", className)}>
      <h1 className="text-3xl font-medium leading-tight tracking-[-0.04em] md:text-5xl">{title}</h1>
      {children && <div className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">{children}</div>}
    </header>
  );
}
