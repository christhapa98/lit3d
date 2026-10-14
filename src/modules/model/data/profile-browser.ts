import { endpoints } from "@/core/constants/endpoints";
import type { PrintProfile } from "@/core/commerce/types";
export type ProfileSort = "recommended" | "time" | "rating";
export function browseProfiles(profiles: PrintProfile[], printer: string, query: string, sort: ProfileSort) {
  const needle = query.trim().toLocaleLowerCase();
  const filtered = profiles.filter(profile => (!printer || profile.printers.includes(printer)) && (!needle || `${profile.title} ${profile.creator || ""} ${profile.materials.join(" ")}`.toLocaleLowerCase().includes(needle)));
  if (sort === "time") filtered.sort((a, b) => (a.seconds > 0 ? a.seconds : Infinity) - (b.seconds > 0 ? b.seconds : Infinity));
  if (sort === "rating") filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0) || (b.ratingCount || 0) - (a.ratingCount || 0));
  return filtered;
}
export function profileSourceUrl(sourceUrl: string, profileId: string) {
  const url = new URL(sourceUrl);
  url.hash = `profileId-${profileId}`;
  return url.href;
}

export function modelFileDownloadUrl(modelId: string, fileId: string) {
  return `${endpoints.modelDownload}?${new URLSearchParams({ model: modelId, file: fileId })}`;
}
