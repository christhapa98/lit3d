import "server-only";
import path from "node:path";
import { cache } from "react";
import { axiosGet } from "@/core/network/http/axios-get";
import { apiClient } from "@/core/network";
import { mapDetail, mapListings } from "@/core/commerce/makerworld-mapper";
import { proxyOrigin } from "@/core/commerce/makerworld-proxy";
import { sharedCache } from "@/core/lib/shared-cache";
import { capDirectory } from "@/core/lib/disk-cap";
import { timed } from "@/core/lib/server-timing";
import type { ModelDetail } from "@/core/commerce/types";
export class SourceError extends Error {
    constructor() { super("SOURCE_UNAVAILABLE"); }
}
// All catalog data comes from the Bambu Lab API. The MakerWorld website is never fetched.
// const bambuApi = "https://api.bambulab.com/v1/design-service";
// Local impersonation proxy (scripts/makerworld-proxy.py, host defaults to makerworld.com).
const bambuApi = `${proxyOrigin}/api/v1/design-service`;
const searchApi = `${proxyOrigin}/api/v1/search-service`;
type Listings = ReturnType<typeof mapListings>;
const queryCache = new Map<string, { result: Listings; expiresAt: number; staleUntil: number }>();
const queryRequests = new Map<string, Promise<Listings>>();

// Next.js never deletes its own cache files, and any model ID or search a visitor makes up would add more.
function capNextCache() {
    if (process.env.NODE_ENV !== "production") return;
    capDirectory(path.join(process.cwd(), ".next", "cache", "fetch-cache"), 200 * 1024 * 1024);
    // Pages rendered at runtime, including one for every unknown model ID. Build output lives elsewhere.
    capDirectory(path.join(process.cwd(), ".next", "server", "route-cache"), 500 * 1024 * 1024);
}

// Listings shared across requests, workers and restarts (`.next/cache`), so a cold process or dev reload
// serves the last good page at once instead of refetching the Bambu catalog. The in-memory map above stays as L1.
const sharedListings = sharedCache(
    (keyword: string, sort: string, offset: string) => getCloudModels(keyword, sort, Number(offset)),
    ["bambu-listings-v1"],
    { revalidate: 3 * 60, tags: () => ["listings"] },
);

function refreshModels(key: string, keyword: string, sort: string, offset: number) {
    const pending = queryRequests.get(key);
    if (pending) return pending;
    // Only the storefront's own first pages persist on disk. Searches and later pages stay in the bounded memory cache.
    const load = keyword || offset ? getCloudModels(keyword, sort, offset) : sharedListings(keyword, sort, String(offset));
    const request = load.then(result => {
        const now = Date.now();
        queryCache.delete(key);
        queryCache.set(key, { result, expiresAt: now + 3 * 60 * 1000, staleUntil: now + 15 * 60 * 1000 });
        if (queryCache.size > 128) queryCache.delete(queryCache.keys().next().value!);
        return result;
    }).finally(() => queryRequests.delete(key));
    queryRequests.set(key, request);
    return request;
}

export const getModels = cache(async (keyword = "", sort = "score", offset = 0) => {
    const safeKeyword = keyword.trim().slice(0, 120);
    const safeSort = ["score", "hotScore", "newUploads", "downloadCount"].includes(sort) ? sort : "score";
    const safeOffset = Number.isFinite(offset) ? Math.max(0, Math.floor(offset)) : 0;
    const key = JSON.stringify([safeKeyword, safeSort, safeOffset]);
    const cached = queryCache.get(key);
    const now = Date.now();
    if (cached && cached.staleUntil > now) {
        if (cached.expiresAt <= now) void refreshModels(key, safeKeyword, safeSort, safeOffset).catch(() => undefined);
        return cached.result;
    }
    return refreshModels(key, safeKeyword, safeSort, safeOffset);
});

let catalogCache: { designs: Record<string, unknown>[]; expiresAt: number } | null = null;
let cloudRequest: Promise<Record<string, unknown>[]> | null = null;

export function _resetCatalogCache() {
    catalogCache = null;
    queryCache.clear();
    queryRequests.clear();
    cloudRequest = null;
}

async function loadCloudCatalog(): Promise<Record<string, unknown>[]> {
    const now = Date.now();
    if (catalogCache && catalogCache.expiresAt > now && catalogCache.designs.length > 0) {
        return catalogCache.designs;
    }
    const offsets = [0, 20, 40, 60, 80, 100, 120, 140];
    const responses = await Promise.all(
        offsets.map(offset =>
            timed("bambu-contests", () => apiClient.get<{ hits?: Array<{ hotDesigns?: unknown[]; awardedDesigns?: unknown[] }> }>(
                `${bambuApi}/contest/list?offset=${offset}`,
                { timeoutMs: 6000, retries: 0, transport: axiosGet }
            )).catch(() => null)
        )
    );
    const seen = new Set<string>();
    const designs: Record<string, unknown>[] = [];
    for (const res of responses) {
        if (!res?.data?.hits) continue;
        for (const hit of res.data.hits) {
            const list = [...(hit.hotDesigns || []), ...(hit.awardedDesigns || [])];
            for (const item of list) {
                if (item && typeof item === "object" && "id" in item) {
                    const idStr = String((item as { id: unknown }).id);
                    if (!seen.has(idStr)) {
                        seen.add(idStr);
                        designs.push(item as Record<string, unknown>);
                    }
                }
            }
        }
    }
    if (designs.length > 0) {
        catalogCache = { designs, expiresAt: now + 5 * 60 * 1000 };
    }
    return designs;
}

function fetchCloudCatalog(): Promise<Record<string, unknown>[]> {
    if (catalogCache && catalogCache.expiresAt > Date.now()) return Promise.resolve(catalogCache.designs);
    if (!cloudRequest) cloudRequest = loadCloudCatalog().finally(() => { cloudRequest = null; });
    return cloudRequest;
}

async function searchDesigns(keyword: string, sort: string, offset: number) {
    const safeOffset = Math.max(0, Math.floor(offset));
    const { data } = await timed("makerworld-search", () => apiClient.get<{ hits?: unknown[]; total?: number }>(
        `${searchApi}/search/design?keyword=${encodeURIComponent(keyword)}&offset=${safeOffset}&limit=20`,
        { timeoutMs: 6000, retries: 0, transport: axiosGet }
    ));
    const hits = [...(data.hits || [])] as Record<string, unknown>[];
    if (sort === "downloadCount") {
        hits.sort((a, b) => (Number(b.downloadCount) || 0) - (Number(a.downloadCount) || 0));
    } else if (sort === "newUploads") {
        hits.sort((a, b) => new Date(String(b.createTime || 0)).getTime() - new Date(String(a.createTime || 0)).getTime());
    } else if (sort !== "score") {
        hits.sort((a, b) => (Number(b.hotScore ?? b.likeCount) || 0) - (Number(a.hotScore ?? a.likeCount) || 0));
    }
    return mapListings({ designs: hits, total: typeof data.total === "number" ? data.total : hits.length });
}

async function getCloudModels(keyword = "", sort = "score", offset = 0) {
    const kw = keyword.trim();
    if (kw) {
        return searchDesigns(kw, sort, offset);
    }
    const rawDesigns = await fetchCloudCatalog();
    if (!rawDesigns.length) {
        throw new SourceError();
    }
    const filtered = [...rawDesigns];

    if (sort === "downloadCount") {
        filtered.sort((a, b) => (Number(b.downloadCount) || 0) - (Number(a.downloadCount) || 0));
    } else if (sort === "newUploads") {
        filtered.sort((a, b) => new Date(String(b.createTime || 0)).getTime() - new Date(String(a.createTime || 0)).getTime());
    } else {
        filtered.sort((a, b) => (Number(b.hotScore ?? b.likeCount) || 0) - (Number(a.hotScore ?? a.likeCount) || 0));
    }

    const safeOffset = Math.max(0, Math.floor(offset));
    return mapListings({ designs: filtered.slice(safeOffset, safeOffset + 20), total: filtered.length });
}

function detailFrom(raw: unknown, id: string) {
    const model = mapDetail(raw);
    if (model.id !== id)
        throw new SourceError();
    return model;
}

async function fetchModelDetail(id: string): Promise<ModelDetail> {
    capNextCache();
    try {
        const { data } = await timed("bambu-design", () => apiClient.get<unknown>(`${bambuApi}/design/${id}`, { timeoutMs: 6000, retries: 0, transport: axiosGet }));
        return detailFrom(data, id);
    } catch {
        throw new SourceError();
    }
}

// Model details change rarely: keep them for an hour across requests (survives restarts via the .next/cache volume).
const sharedModel = sharedCache(fetchModelDetail, ["makerworld-model-v1"], { revalidate: 60 * 60, tags: id => ["models", `model:${id}`] });

export const getModel = cache(async (id: string) => {
    if (!/^\d{1,12}$/.test(id))
        throw new SourceError();
    try {
        return await sharedModel(id);
    } catch {
        throw new SourceError();
    }
});
