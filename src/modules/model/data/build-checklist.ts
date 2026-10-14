import type { BuildPart } from "@/core/commerce/types";
function csvCell(value: string) {
  const safe = /^[\s]*[=+@-]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}
export function checklistCsv(title: string, parts: BuildPart[], headers: string[]) {
  return '\uFEFF' + [headers.map(csvCell).join(","), ...parts.map(part => [title, part.name, part.variant, String(part.quantity), part.url || ""].map(csvCell).join(","))].join("\r\n");
}
