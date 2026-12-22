import "server-only";
import { apiClient } from "@/core/network";
import { axiosGet } from "@/core/network/http/axios-get";
import { getModel } from "@/core/commerce/makerworld";
import { viaProxy } from "@/core/commerce/makerworld-proxy";
import { safeAssetUrl, assetHosts } from "@/core/commerce/model-assets";
export async function downloadModelFile(modelId: string, fileId: string) {
  if (!/^\d{1,12}$/.test(modelId) || !fileId || fileId.length > 512) throw new Error("INVALID_FILE");
  const model = await getModel(modelId);
  const file = model.files?.find(item => item.id === fileId);
  if (!file) throw new Error("FILE_NOT_FOUND");
  const url = safeAssetUrl(file.url, assetHosts);
  if (!url) return { sourceUrl: model.sourceUrl };
  try {
    const via = viaProxy(url);
    const { data } = await apiClient.get<ArrayBuffer>(via.url, { responseType: "arrayBuffer", timeoutMs: 15000, retries: 0, transport: axiosGet, headers: via.headers });
    if (!data.byteLength) throw new Error("EMPTY_FILE");
    const name = file.name.split("/").pop()!.replace(/[\u0000-\u001f\u007f]/g, "");
    const encoded = encodeURIComponent(name).replace(/['()*]/g, char => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);
    return { bytes: data, disposition: `attachment; filename*=UTF-8''${encoded}` };
  } catch {
    // Downloads needing source authentication, or exceeding the transport limit,
    // continue through MakerWorld instead of sharing credentials or buffering large files.
    return { sourceUrl: model.sourceUrl };
  }
}
