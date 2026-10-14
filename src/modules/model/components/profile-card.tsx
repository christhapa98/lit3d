"use client";
import { Clock, Check, Star, Weight, Box } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { CatalogImage } from "@/components/catalog-image";
import type { PrintProfile } from "@/core/commerce/types";
export function ProfileCard({ profile, selected, onSelect }: { profile: PrintProfile; selected: boolean; onSelect: (id: string) => void }) {
  const t = useTranslations("Store");
  function select() { onSelect(profile.id); }
  return <Button type="button" variant="outline" aria-pressed={selected} onClick={select}
    className={cn("h-auto w-full justify-start gap-3 rounded-lg p-3 text-left whitespace-normal motion-reduce:transition-none", selected && "border-foreground bg-muted")}>
    <span className="relative size-16 shrink-0 overflow-hidden rounded-md bg-muted">
      {profile.image ? <CatalogImage src={profile.image} alt="" sizes="64px" className="object-cover" /> : <Box className="absolute inset-0 m-auto size-6 text-muted-foreground" />}
    </span>
    <span className="min-w-0 flex-1">
      <span className="flex items-start justify-between gap-2"><span className="line-clamp-2 text-sm font-medium leading-snug">{profile.title}</span>{selected && <Check className="mt-0.5 size-4 shrink-0" />}</span>
      <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-normal text-muted-foreground">
        {profile.designer && <span className="font-medium text-foreground">{t("designer")}</span>}
        {profile.seconds > 0 && <span className="inline-flex items-center gap-1"><Clock className="size-3" />{t("hours", { count: Math.round(profile.seconds / 360) / 10 })}</span>}
        {profile.grams > 0 && <span className="inline-flex items-center gap-1"><Weight className="size-3" />{t("grams", { count: profile.grams })}</span>}
        {!!profile.rating && <span className="inline-flex items-center gap-1"><Star className="size-3" />{t("profileRating", { rating: profile.rating, count: profile.ratingCount || 0 })}</span>}
      </span>
    </span>
  </Button>;
}
