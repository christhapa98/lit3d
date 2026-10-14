import type { BuildPart, ModelFile } from "@/core/commerce/types";

export function safeAssetUrl(value: unknown, hosts: readonly string[]): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.port && hosts.includes(url.hostname) ? url.href : null;
  } catch { return null; }
}
export const assetHosts = ["makerworld.bblmw.com", "public-cdn.bblmw.com", "public-cdn.bambulab.com"];
const records = (value: unknown): Record<string, unknown>[] => Array.isArray(value)
  ? value.filter((item): item is Record<string, unknown> => !!item && typeof item === "object" && !Array.isArray(item)) : [];
const text = (value: unknown) => typeof value === "string" ? value : "";

export function mapModelFiles(extension: Record<string, unknown>): ModelFile[] {
  const files: ModelFile[] = [];
  function walk(items: unknown, kind: ModelFile["kind"], parent = "", depth = 0) {
    if (depth > 8) return;
    for (const file of records(items)) {
      if (file.isDir) { walk(file.children, kind, `${parent}${text(file.dirName)}/`, depth + 1); continue; }
      const name = text(file.modelName || file.name);
      if (!name) continue;
      const url = safeAssetUrl(file.modelUrl || file.url, assetHosts);
      files.push({ id: `${kind}:${text(file.unikey) || parent + name}`, name: parent + name,
        format: (text(file.modelType) || name.split(".").pop() || "FILE").toUpperCase().slice(0, 12), kind, url,
        bytes: typeof file.modelSize === "number" && file.modelSize > 0 ? file.modelSize : undefined });
    }
  }
  walk(extension.model_files, "model");
  walk(extension.design_guide, "guide");
  walk(extension.design_bom, "guide");
  walk(extension.design_other, "other");
  return [...new Map(files.map(file => [file.id, file])).values()];
}

export function mapBuildParts(extension: Record<string, unknown>): BuildPart[] {
  const parts: BuildPart[] = [];
  for (const [key, kind] of [["boms", "hardware"], ["boms_of_filaments", "filament"], ["boms_of_materials", "material"]] as const) {
    for (const item of records(extension[key])) {
      const name = text(item.displayParentTitle || item.parentTitle || item.displayTitle || item.title);
      if (!name) continue;
      parts.push({ id: `${kind}:${text(item.sku) || name}`, name, variant: text(item.displayTitle || item.title), kind,
        quantity: typeof item.quantity === "number" && Number.isInteger(item.quantity) && item.quantity > 0 ? item.quantity : 1,
        url: safeAssetUrl(item.url, ["store.bambulab.com", "asia.store.bambulab.com", "eu.store.bambulab.com", "us.store.bambulab.com", "uk.store.bambulab.com", "ca.store.bambulab.com", "au.store.bambulab.com"]) });
    }
  }
  return [...new Map(parts.map(part => [part.id, part])).values()];
}
