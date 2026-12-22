import type { ReactNode } from "react";

export function ProductGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-4 md:gap-y-8 lg:grid-cols-4 lg:gap-x-6">{children}</div>;
}
