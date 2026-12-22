import "server-only";
import { cache } from "react";
import { axiosGet } from "@/core/network/http/axios-get";
import { apiClient } from "@/core/network";
import { mapDetail, mapListings } from "@/core/commerce/makerworld-mapper";
import { sharedCache } from "@/core/lib/shared-cache";
import { timed } from "@/core/lib/server-timing";
import type { ModelDetail } from "@/core/commerce/types";
export class SourceError extends Error {
    constructor() { super("SOURCE_UNAVAILABLE"); }
}
// All catalog data comes from the Bambu Lab API. The MakerWorld website is never fetched.
const bambuApi = "https://api.bambulab.com/v1/design-service";
type Listings = ReturnType<typeof mapListings>;
const queryCache = new Map<string, { result: Listings; expiresAt: number; staleUntil: number }>();
const queryRequests = new Map<string, Promise<Listings>>();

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
    const request = sharedListings(keyword, sort, String(offset)).then(result => {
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

function getSearchTokens(query: string): string[] {
    const q = query.trim().toLowerCase();
    const tokens = new Set<string>([q]);
    if (q.endsWith("ies") && q.length > 4) {
        tokens.add(q.slice(0, -3) + "y");
    } else if (q.endsWith("es") && q.length > 4) {
        tokens.add(q.slice(0, -2));
        tokens.add(q.slice(0, -1));
    } else if (q.endsWith("s") && q.length > 3) {
        tokens.add(q.slice(0, -1));
    }
    return Array.from(tokens);
}

async function getCloudModels(keyword = "", sort = "score", offset = 0) {
    const rawDesigns = await fetchCloudCatalog();
    if (!rawDesigns.length) {
        throw new SourceError();
    }
    let filtered = [...rawDesigns];
    const kw = keyword.trim().toLowerCase();
    if (kw) {
        const tokens = getSearchTokens(kw);
        filtered = filtered.filter(d => {
            const title = typeof d.title === "string" ? d.title.toLowerCase() : "";
            const titleTrans = typeof d.titleTranslated === "string" ? d.titleTranslated.toLowerCase() : "";
            const slug = typeof d.slug === "string" ? d.slug.toLowerCase() : "";
            const creator = d.designCreator && typeof d.designCreator === "object"
                ? String((d.designCreator as { name?: string; handle?: string }).name || (d.designCreator as { name?: string; handle?: string }).handle || "").toLowerCase()
                : "";
            const contestObj = d.contest && typeof d.contest === "object"
                ? String((d.contest as { contestName?: string }).contestName || "").toLowerCase()
                : "";
            const haystack = `${title} ${titleTrans} ${slug} ${creator} ${contestObj}`;
            return tokens.some(token => haystack.includes(token));
        });
    }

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
