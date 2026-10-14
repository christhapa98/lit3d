import { createElement, type ReactNode } from "react";
import { CatalogImage } from "@/components/catalog-image";
import type { DescriptionNode } from "@/core/commerce/types";
const classes: Record<string, string> = {
  p: "my-4 leading-relaxed", h1: "mt-8 mb-4 text-2xl font-semibold tracking-tight text-foreground", h2: "mt-8 mb-4 text-xl font-semibold tracking-tight text-foreground",
  h3: "mt-6 mb-3 text-lg font-semibold text-foreground", h4: "mt-5 mb-2 font-semibold text-foreground", h5: "mt-5 mb-2 font-semibold", h6: "mt-5 mb-2 font-semibold",
  ul: "my-4 list-disc space-y-2 pl-6", ol: "my-4 list-decimal space-y-2 pl-6", blockquote: "my-5 border-l-2 border-border pl-4", pre: "my-4 overflow-x-auto rounded-md bg-muted p-4 text-xs",
  code: "font-mono text-sm", a: "text-foreground underline underline-offset-4 break-words", table: "my-5 w-full text-sm", td: "border border-border p-2", th: "border border-border p-2 text-left font-semibold", hr: "my-6 border-border",
};
function renderNode(node: DescriptionNode, key: string): ReactNode {
  if (node.tag === "text") return node.text;
  if (node.tag === "img" && node.src) return <span key={key} className="relative my-5 block aspect-[4/3] w-full overflow-hidden bg-muted"><CatalogImage src={node.src} alt={node.alt || ""} sizes="(max-width: 1023px) calc(100vw - 40px), 720px" className="object-contain" /></span>;
  const children = node.children?.map((child, index) => renderNode(child, `${key}.${index}`));
  if (node.tag === "a" && !node.href) return <span key={key}>{children}</span>;
  const tag = node.tag === "h1" ? "h2" : node.tag;
  return createElement(tag, { key, className: classes[node.tag], ...(node.tag === "a" ? { href: node.href, target: "_blank", rel: "noreferrer noopener" } : {}) }, ...(["br", "hr"].includes(tag) ? [] : children || []));
}
export function RichDescription({ content, fallback }: { content?: DescriptionNode[]; fallback: string }) {
  return <div className="min-w-0 max-w-[75ch] break-words text-base leading-7 text-muted-foreground [&_strong]:font-semibold [&_strong]:text-foreground">
    {content?.length ? content.map((node, index) => renderNode(node, `description.${index}`)) : <p className="whitespace-pre-line leading-relaxed">{fallback}</p>}
  </div>;
}
