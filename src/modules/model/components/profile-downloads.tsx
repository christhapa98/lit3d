"use client";
import { useTranslations } from "next-intl";
import type { PrintProfile } from "@/core/commerce/types";
export function ProfileDownloads({ profile }: { profile: PrintProfile }) {
  const t = useTranslations("Store");
  return <div className="border-t border-border pt-5 xl:border-t-0 xl:pt-0">
    <p className="text-xs text-muted-foreground">{t("selectedFile")}</p>
    <p className="mt-1 text-sm font-medium leading-snug">{profile.title}</p>
    {profile.studio && <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{t("studioProfileNote")}</p>}
    {!!profile.printers.length && <p className="mt-3 text-xs leading-relaxed text-muted-foreground"><span className="font-medium text-foreground">{t("compatiblePrinters")}: </span>{profile.printers.join(", ")}</p>}
    {(profile.layerHeight || profile.wallLoops || profile.infill) && <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
      {[profile.layerHeight && t("layerHeight", { value: profile.layerHeight }), profile.wallLoops && t("wallLoops", { value: profile.wallLoops }), profile.infill && t("infill", { value: profile.infill })].filter(Boolean).join(" · ")}
    </p>}
    {profile.needsAms && <p className="mt-2 text-xs font-medium">{t("amsRequired")}</p>}
  </div>;
}
