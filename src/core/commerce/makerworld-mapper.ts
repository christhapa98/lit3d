import { z } from "zod";
import { parseDescription } from "@/core/commerce/description-content";
import { mapBuildParts, mapModelFiles } from "@/core/commerce/model-assets";
import type { ModelDetail, ModelSummary, PrintProfile } from "@/core/commerce/types";
const creator = z.object({ name: z.string().optional(), handle: z.string().optional() }).passthrough().optional();
const summarySchema = z.object({
    id: z.union([z.string(), z.number()]),
    title: z.string(),
    slug: z.string().optional(),
    cover: z.string().optional(),
    coverUrl: z.string().optional(),
    coverPortrait: z.string().optional(),
    designCreator: creator,
    downloadCount: z.number().optional(),
    likeCount: z.number().optional(),
    designExtension: z.object({
        design_pictures: z.array(z.object({ url: z.string() }).passthrough()).optional(),
    }).passthrough().optional(),
}).passthrough();
export function safeImage(value: unknown): string | null {
    if (typeof value !== "string")
        return null;
    try {
        const u = new URL(value);
        return u.protocol === "https:" && ["makerworld.bblmw.com", "public-cdn.bblmw.com", "public-cdn.bambulab.com"].includes(u.hostname) ? u.href : null;
    }
    catch {
        return null;
    }
}
export function plainText(value: unknown): string {
    if (typeof value !== "string")
        return "";
    return value.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "").replace(/<\/(?:p|li|h[1-6])>/gi, "\n").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/[ \t]+/g, " ").trim();
}
export function mapSummary(raw: unknown): ModelSummary {
    const d = summarySchema.parse(raw);
    const mainImg = safeImage(d.coverUrl || d.cover);
    const portraitImg = safeImage(d.coverPortrait);
    const extImgs = (d.designExtension?.design_pictures || []).map(p => safeImage(p.url)).filter((s): s is string => !!s);
    const images = [...new Set([mainImg, ...extImgs, portraitImg].filter((s): s is string => !!s))];
    return {
        id: String(d.id),
        title: d.title,
        slug: d.slug || "",
        image: mainImg,
        images: images.length ? images : (mainImg ? [mainImg] : []),
        creator: d.designCreator?.name || d.designCreator?.handle || "",
        downloads: d.downloadCount || 0,
        likes: d.likeCount || 0,
    };
}
const profileSchema = z.object({ id: z.union([z.number(), z.string()]), title: z.string(), cover: z.string().optional(), instanceCreator: creator, isOfficial: z.boolean().optional(), isDefault: z.boolean().optional(), needAms: z.boolean().optional(), summary: z.string().optional(), ratingCount: z.number().optional(), ratingScoreTotal: z.number().optional(), prediction: z.coerce.number().finite().nonnegative().catch(0), weight: z.coerce.number().finite().nonnegative().catch(0), instanceFilaments: z.array(z.object({ type: z.string().optional() }).passthrough()).optional(), extention: z.object({ modelInfo: z.object({ compatibility: z.object({ devProductName: z.string().optional() }).passthrough().optional(), otherCompatibility: z.array(z.object({ devProductName: z.string().optional() }).passthrough()).optional(), plates: z.array(z.object({ filaments: z.array(z.object({ type: z.string().optional() }).passthrough()).optional() }).passthrough()).optional() }).passthrough().optional() }).passthrough().optional() }).passthrough();
function mapProfile(raw: unknown, designerId?: unknown): PrintProfile | null {
    const result = profileSchema.safeParse(raw);
    if (!result.success)
        return null;
    const d = result.data, info = d.extention?.modelInfo;
    const materials = [...(d.instanceFilaments || []), ...(info?.plates || []).flatMap(p => p.filaments || [])].map(f => f.type).filter((s): s is string => !!s);
    const settings = z.object({ layerHeight: z.string().optional(), wallLoops: z.string().optional(), sparseInfillDensity: z.string().optional() }).safeParse(info?.projectSettings);
    const ratingCount = Math.max(0, d.ratingCount || 0);
    const rating = ratingCount && d.ratingScoreTotal ? d.ratingScoreTotal / ratingCount : undefined;
    return { image: safeImage(d.cover), creator: d.instanceCreator?.name || d.instanceCreator?.handle || "", designer: !!designerId && d.instanceCreator?.uid === designerId,
        isDefault: d.isDefault || false, needsAms: d.needAms || false, description: plainText(d.summary), ratingCount,
        rating: rating && rating > 0 && rating <= 5 ? Math.round(rating * 10) / 10 : undefined,
        layerHeight: settings.success ? settings.data.layerHeight : undefined, wallLoops: settings.success ? settings.data.wallLoops : undefined,
        infill: settings.success ? settings.data.sparseInfillDensity : undefined,
        id: String(d.id), title: d.title, seconds: d.prediction, grams: d.weight, materials: [...new Set(materials)], printers: [info?.compatibility?.devProductName, ...(info?.otherCompatibility || []).map(p => p.devProductName)].filter((s): s is string => !!s), plates: info?.plates?.length || 0 };
}
export function mapDetail(raw: unknown): ModelDetail {
    const d = summarySchema.extend({
        summary: z.string().optional(),
        tags: z.array(z.string()).optional(),
        license: z.string().optional(),
        instances: z.array(z.unknown()).optional(),
    }).parse(raw);
    const summary = mapSummary(d);
    return {
        ...summary,
        description: plainText(d.summary),
        descriptionContent: parseDescription(d.summary),
        files: mapModelFiles(d.designExtension || {}),
        buildParts: mapBuildParts(d.designExtension || {}),
        defaultProfileId: d.defaultInstanceId ? String(d.defaultInstanceId) : undefined,
        images: summary.images && summary.images.length ? summary.images : (summary.image ? [summary.image] : []),
        tags: d.tags || [],
        license: d.license || "",
        profiles: (d.instances || []).map(profile => mapProfile(profile, d.designCreator?.uid)).filter((p): p is PrintProfile => !!p),
        sourceUrl: `https://makerworld.com/en/models/${summary.id}`,
    };
}
export function parsePage(html: string): Record<string, unknown> {
    const match = html.match(/<script\b(?=[^>]*\bid=["']__NEXT_DATA__["'])[^>]*>([\s\S]*?)<\/script>/i);
    if (!match)
        throw new Error("SOURCE_FORMAT");
    const result = z.object({ props: z.object({ pageProps: z.record(z.string(), z.unknown()) }) }).parse(JSON.parse(match[1]));
    return result.props.pageProps;
}
export function mapListings(props: Record<string, unknown>): {
    models: ModelSummary[];
    total: number;
} {
    const home = z.object({ foryouData: z.object({ hits: z.array(z.object({ design: z.unknown().optional() }).passthrough()) }).optional() }).passthrough().safeParse(props.v2Props);
    if (!Array.isArray(props.designs) && (!home.success || !home.data.foryouData))
        throw new Error("SOURCE_FORMAT");
    const raws = Array.isArray(props.designs) ? props.designs : (home.success ? home.data.foryouData?.hits.map(h => h.design).filter(Boolean) : []) || [];
    const models = raws.flatMap(raw => {
        try {
            return [mapSummary(raw)];
        }
        catch {
            return [];
        }
    });
    if (raws.length && !models.length)
        throw new Error("SOURCE_FORMAT");
    return { models, total: typeof props.total === 'number' ? props.total : models.length };
}
