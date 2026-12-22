import "server-only";
import { readdir, rm, stat } from "node:fs/promises";
import path from "node:path";

const checkEveryMs = 60_000;
const lastCheck = new Map<string, number>();

/**
 * Delete the oldest entries in a cache folder once it exceeds `maxBytes`, down to 80% of it.
 * Files sharing a name up to the first dot are one entry (`12.html`, `12.meta`, `12.segments/…`) and go together.
 */
export async function pruneDirectory(directory: string, maxBytes: number) {
  const files = await readdir(directory, { recursive: true, withFileTypes: true }).catch(() => []);
  const entries = new Map<string, { bytes: number; modified: number; paths: Set<string> }>();
  let total = 0;
  for (const file of files) {
    if (!file.isFile()) continue;
    const full = path.join(file.parentPath, file.name);
    const info = await stat(full).catch(() => null);
    if (!info) continue;
    const parts = path.relative(directory, full).split(path.sep);
    const dotted = parts.findIndex(part => part.includes("."));
    const top = dotted < 0 ? parts : parts.slice(0, dotted + 1);
    const key = path.join(...top.slice(0, -1), top.at(-1)!.split(".")[0]);
    const entry = entries.get(key) ?? { bytes: 0, modified: 0, paths: new Set<string>() };
    entry.bytes += info.size;
    entry.modified = Math.max(entry.modified, info.mtimeMs);
    entry.paths.add(path.join(directory, ...top));
    entries.set(key, entry);
    total += info.size;
  }
  if (total <= maxBytes) return;
  for (const entry of [...entries.values()].sort((a, b) => a.modified - b.modified)) {
    if (total <= maxBytes * 0.8) break;
    await Promise.all([...entry.paths].map(target => rm(target, { recursive: true, force: true })));
    total -= entry.bytes;
  }
}

/** Call after writing to a disk cache. Checks each folder at most once a minute, in the background. */
export function capDirectory(directory: string, maxBytes: number, now = Date.now()) {
  if (now - (lastCheck.get(directory) ?? -Infinity) < checkEveryMs) return;
  lastCheck.set(directory, now);
  void pruneDirectory(directory, maxBytes).catch(error => console.warn("[disk-cap] prune failed", error));
}
