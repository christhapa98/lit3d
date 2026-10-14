import type { DescriptionNode } from "@/core/commerce/types";
import { assetHosts, safeAssetUrl } from "@/core/commerce/model-assets";

const allowed = new Set(["p", "h1", "h2", "h3", "h4", "h5", "h6", "strong", "b", "em", "i", "u", "s", "ul", "ol", "li", "br", "blockquote", "pre", "code", "a", "img", "table", "thead", "tbody", "tr", "th", "td", "hr"]);
const voidTags = new Set(["br", "img", "hr"]);
export function decodeEntities(value: string): string {
  const named: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
  return value.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (match, entity: string) => {
    if (entity[0] !== "#") return named[entity.toLowerCase()] || match;
    const n = entity[1].toLowerCase() === "x" ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10);
    return n > 0 && n <= 0x10ffff && !(n >= 0xd800 && n <= 0xdfff) ? String.fromCodePoint(n) : "";
  });
}
function attribute(token: string, name: string) {
  const match = token.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return match ? decodeEntities(match[1] ?? match[2] ?? match[3]) : "";
}
function safeLink(value: string): string | undefined {
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password) return url.href;
  } catch { /* Invalid links are rendered as text. */ }
}
/** Parse a small presentation-only subset into React-safe nodes, never raw HTML. */
export function parseDescription(value: unknown): DescriptionNode[] {
  if (typeof value !== "string") return [];
  const source = value.slice(0, 200_000).replace(/<(script|style|iframe|object|svg|math|template)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi, "").replace(/<!--[\s\S]*?-->/g, "");
  const root: DescriptionNode = { tag: "root", children: [] };
  const stack = [root];
  let count = 0;
  for (const token of source.match(/<[^>]*>|[^<]+/g) || []) {
    if (++count > 6000) break;
    const parent = stack[stack.length - 1];
    if (!token.startsWith("<")) { parent.children!.push({ tag: "text", text: decodeEntities(token) }); continue; }
    const closing = token.match(/^<\/\s*([\w-]+)/);
    if (closing) {
      const index = stack.findLastIndex(node => node.tag === closing[1].toLowerCase());
      if (index > 0) stack.length = index;
      continue;
    }
    const tag = token.match(/^<\s*([\w-]+)/)?.[1].toLowerCase();
    if (!tag || !allowed.has(tag)) continue;
    const node: DescriptionNode = { tag, children: [] };
    if (tag === "a") node.href = safeLink(attribute(token, "href"));
    if (tag === "img") {
      node.src = safeAssetUrl(attribute(token, "src"), assetHosts) || undefined;
      node.alt = attribute(token, "alt");
      if (!node.src) continue;
    }
    parent.children!.push(node);
    if (!voidTags.has(tag) && stack.length < 30 && !token.endsWith("/>")) stack.push(node);
  }
  return root.children!;
}
