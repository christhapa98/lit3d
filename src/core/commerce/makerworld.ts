import "server-only";
import { cache } from "react";
import { axiosGet } from "@/core/network/http/axios-get";
import { apiClient, HttpError } from "@/core/network";
import { bootstrapBuildId, nextDataPath, pageBuildId, pageDataProps } from "@/core/commerce/makerworld-page-data";
import { mapDetail, mapListings, parsePage } from "@/core/commerce/makerworld-mapper";
import { sharedCache } from "@/core/lib/shared-cache";
import { timed } from "@/core/lib/server-timing";
import type { ModelDetail } from "@/core/commerce/types";
export class SourceError extends Error {
    constructor() { super("SOURCE_UNAVAILABLE"); }
}
const origin = () => process.env.MAKERWORLD_ORIGIN || "https://makerworld.com";
// Last known-good Next build ID. Survives across requests so a MakerWorld deploy costs one 404, not one per request.
let knownBuild: { id: string; expiresAt: number } | null = null;
let buildRequest: Promise<string> | null = null;
function currentBuild() {
    return knownBuild && knownBuild.expiresAt > Date.now() ? knownBuild.id : process.env.MAKERWORLD_BUILD_ID || bootstrapBuildId;
}
function discoverBuild() {
    if (!buildRequest) buildRequest = timed("makerworld-build", () => apiClient.get<string>(`${origin()}/en`, { responseType: "text", timeoutMs: 5000, retries: 0, headers: { Accept: "text/html" }, transport: axiosGet }))
        .then(({ data }) => {
            const id = pageBuildId(data);
            knownBuild = { id, expiresAt: Date.now() + 6 * 60 * 60 * 1000 };
            return id;
        })
        .finally(() => { buildRequest = null; });
    return buildRequest;
}
async function jsonPage(path: string, build: string) {
    const { data } = await timed("makerworld-data", () => apiClient.get<unknown>(`${origin()}${nextDataPath(build, path)}`, { timeoutMs: 5000, retries: 0, transport: axiosGet }));
    return pageDataProps(data);
}
async function page(path: string) {
    try {
        const build = currentBuild();
        try {
            return await jsonPage(path, build);
        } catch (error) {
            // Next data URLs change on deployment. Refresh only for a missing build.
            if (error instanceof HttpError && error.status === 404) {
                return await jsonPage(path, await discoverBuild());
            }
            throw error;
        }
    } catch (error) {
        if (error instanceof HttpError && [401, 403, 429].includes(error.status)) throw new SourceError();
        try {
            const { data } = await timed("makerworld-html", () => apiClient.get<string>(`${origin()}${path}`, { responseType: "text", timeoutMs: 5000, retries: 0, headers: { Accept: "text/html" }, transport: axiosGet }));
            return parsePage(data);
        } catch {
            throw new SourceError();
        }
    }
}
type Listings = ReturnType<typeof mapListings>;
const queryCache = new Map<string, { result: Listings; expiresAt: number; staleUntil: number }>();
const queryRequests = new Map<string, Promise<Listings>>();
let blockedUntil = 0;

async function loadModels(keyword: string, sort: string, offset: number): Promise<Listings> {
    if (Date.now() < blockedUntil) return getCloudModels(keyword, sort, offset);
    try {
        const params: Record<string, string> = { keyword, orderBy: sort };
        if (offset > 0) params.offset = String(offset);
        const query = new URLSearchParams(params);
        return mapListings(await page(keyword || sort !== "score" || offset > 0 ? `/en/search/models?${query}` : "/en"));
    } catch {
        // Avoid repeating a blocked website request for every search or page.
        blockedUntil = Date.now() + 60 * 1000;
        return getCloudModels(keyword, sort, offset);
    }
}

function refreshModels(key: string, keyword: string, sort: string, offset: number) {
    const pending = queryRequests.get(key);
    if (pending) return pending;
    const request = loadModels(keyword, sort, offset).then(result => {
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
    blockedUntil = 0;
    knownBuild = null;
    buildRequest = null;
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
                `https://api.bambulab.com/v1/design-service/contest/list?offset=${offset}`,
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

/** Start `second` only when `first` is slow or fails; resolve with whichever succeeds first. */
function hedged<T>(first: () => Promise<T>, second: () => Promise<T>, delayMs: number): Promise<T> {
    return new Promise<T>((resolve, reject) => {
        let pending = 2, started = false, done = false;
        const fail = (error: unknown) => { if (--pending === 0 && !done) reject(error); else startSecond(); };
        const win = (value: T) => { if (!done) { done = true; resolve(value); } };
        const startSecond = () => { if (started || done) return; started = true; clearTimeout(timer); second().then(win, fail); };
        const timer = setTimeout(startSecond, delayMs);
        first().then(win, fail);
    });
}

async function fetchModelDetail(id: string): Promise<ModelDetail> {
    try {
        return await hedged(
            () => timed("bambu-design", () => apiClient.get<unknown>(`https://api.bambulab.com/v1/design-service/design/${id}`, { timeoutMs: 6000, retries: 0, transport: axiosGet })).then(({ data }) => detailFrom(data, id)),
            () => timed("makerworld-design", () => apiClient.get<unknown>(`${origin()}/api/v1/design-service/design/${id}`, { timeoutMs: 6000, retries: 0, transport: axiosGet })).then(({ data }) => detailFrom(data, id)),
            1500,
        );
    } catch {
        try {
            return detailFrom((await page(`/en/models/${id}`)).design, id);
        } catch {
            throw new SourceError();
        }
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
