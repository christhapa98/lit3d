import "server-only";
// Next.js already installs Sharp for its image optimizer; reuse that runtime.
import sharp from "sharp";
import { createHash } from "node:crypto";
import { mkdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { apiClient } from "@/core/network";
import { capDirectory } from "@/core/lib/disk-cap";
import { createLimiter } from "@/core/lib/limiter";
import { axiosGet } from "@/core/network/http/axios-get";
import { safeImage } from "@/core/commerce/makerworld-mapper";
import { viaProxy } from "@/core/commerce/makerworld-proxy";

const widths = new Set([32, 48, 64, 80, 96, 128, 160, 192, 256, 320, 384, 480, 576, 640, 750, 828, 1080, 1200, 1440, 1920, 2048, 3840]);
const previews = new Map<string, { bytes: Uint8Array; expires: number }>();
let previewBytes = 0;
const requests = new Map<string, Promise<Uint8Array>>();
const sources = new Map<string, { data: ArrayBuffer; expires: number }>();
const downloads = new Map<string, Promise<ArrayBuffer>>();
let sourceBytes = 0;
const maxDiskBytes = 500 * 1024 * 1024;
// Bound memory and CPU on a small VPS: a source is up to 8 MB, a decoded image up to 100 MB.
const limitDownloads = createLimiter(8, 200);
const limitEncodes = createLimiter(2, 200);

// Encoded previews also go to disk so a restart or redeploy does not re-run Sharp.
// On by default in production (point IMAGE_CACHE_DIR at the mounted .next/cache volume); off in tests.
function diskDir() {
  if (process.env.IMAGE_CACHE_DIR) return process.env.IMAGE_CACHE_DIR;
  return process.env.NODE_ENV === "production" ? path.join(process.cwd(), ".next", "cache", "lit3d-previews") : null;
}
function diskPath(key: string) {
  const dir = diskDir();
  if (!dir) return null;
  const hash = createHash("sha256").update(key).digest("hex");
  return path.join(dir, hash.slice(0, 2), `${hash}.webp`);
}
async function readDisk(key: string) {
  const file = diskPath(key);
  if (!file) return null;
  try {
    // Re-encode after 30 days so source image changes eventually show.
    if (Date.now() - (await stat(file)).mtimeMs > 30 * 24 * 60 * 60 * 1000) return null;
    return new Uint8Array(await readFile(file));
  } catch { return null; }
}
async function writeDisk(key: string, bytes: Uint8Array) {
  const file = diskPath(key);
  if (!file) return;
  try {
    await mkdir(path.dirname(file), { recursive: true });
    const temp = `${file}.${process.pid}.tmp`;
    await writeFile(temp, bytes);
    await rename(temp, file);
    capDirectory(diskDir()!, maxDiskBytes);
  } catch { /* Disk cache is best-effort. */ }
}

function imageSource(source: string) {
  const cached = sources.get(source);
  if (cached && cached.expires > Date.now()) return Promise.resolve(cached.data);
  const pending = downloads.get(source);
  if (pending) return pending;
  const via = viaProxy(source);
  const request = limitDownloads(() => apiClient.get<ArrayBuffer>(via.url, {
    responseType: "arrayBuffer", timeoutMs: 10000, retries: 0, transport: axiosGet, headers: via.headers,
  })).then(({ data }) => {
    const previous = sources.get(source);
    if (previous) sourceBytes -= previous.data.byteLength;
    sources.delete(source);
    sources.set(source, { data, expires: Date.now() + 60 * 60 * 1000 });
    sourceBytes += data.byteLength;
    while ((sourceBytes > 32 * 1024 * 1024 || sources.size > 64) && sources.size) {
      const oldest = sources.keys().next().value!;
      sourceBytes -= sources.get(oldest)!.data.byteLength;
      sources.delete(oldest);
    }
    return data;
  }).finally(() => downloads.delete(source));
  downloads.set(source, request);
  return request;
}

export function previewInput(src: string, width: number, quality: number) {
  const source = safeImage(src);
  if (!source || new URL(source).username || new URL(source).password || new URL(source).port || !widths.has(width) || ![60, 75].includes(quality)) {
    throw new Error("INVALID_IMAGE");
  }
  return { source, width, quality };
}

export async function getImagePreview(src: string, width: number, quality: number) {
  const input = previewInput(src, width, quality);
  const key = JSON.stringify(input);
  const cached = previews.get(key);
  if (cached && cached.expires > Date.now()) return cached.bytes;
  const pending = requests.get(key);
  if (pending) return pending;
  const request = (async () => {
    let bytes = await readDisk(key);
    if (!bytes) {
      const data = await imageSource(input.source);
      bytes = new Uint8Array(await limitEncodes(() => sharp(Buffer.from(data), {
        animated: false, limitInputPixels: 25_000_000,
      }).resize({ width: input.width, withoutEnlargement: true }).webp({ quality: input.quality }).toBuffer()));
      void writeDisk(key, bytes);
    }
    const previous = previews.get(key);
    if (previous) previewBytes -= previous.bytes.byteLength;
    previews.delete(key);
    previews.set(key, { bytes, expires: Date.now() + 24 * 60 * 60 * 1000 });
    previewBytes += bytes.byteLength;
    while ((previews.size > 128 || previewBytes > 16 * 1024 * 1024) && previews.size) {
      const oldest = previews.keys().next().value!;
      previewBytes -= previews.get(oldest)!.bytes.byteLength;
      previews.delete(oldest);
    }
    return bytes;
  })().finally(() => requests.delete(key));
  requests.set(key, request);
  return request;
}
