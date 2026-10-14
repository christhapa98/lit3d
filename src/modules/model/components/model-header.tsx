import type { ModelSummary } from "@/core/commerce/types";

export function ModelHeader({ model }: { model: ModelSummary }) {
  return (
    <header className="store-enter mb-10 mt-6 border-b border-border pb-8">
      <h1 className="max-w-4xl text-4xl font-medium leading-[1.08] tracking-[-0.045em] md:text-5xl">{model.title}</h1>
    </header>
  );
}
