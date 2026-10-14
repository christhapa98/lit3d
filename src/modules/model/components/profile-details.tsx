import { useTranslations } from "next-intl";
import { Clock, Weight } from "lucide-react";
import type { PrintProfile } from "@/core/commerce/types";

export function ProfileDetails({ profile }: { profile: PrintProfile }) {
  const t = useTranslations("Store");
  return (
    <div className="mt-5">
      <div className="grid grid-cols-2 gap-3 text-sm">
        <span className="flex items-center gap-2">
          <Clock className="size-4 text-muted-foreground" />
          {t("hours", { count: Math.round(profile.seconds / 3600 * 10) / 10 })}
        </span>
        <span className="flex items-center gap-2">
          <Weight className="size-4 text-muted-foreground" />{t("grams", { count: profile.grams })}
        </span>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        {profile.materials.join(", ") || t("materialUnknown")} · {t("plates", { count: profile.plates })}
      </p>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{t("estimateNote")}</p>
    </div>
  );
}
