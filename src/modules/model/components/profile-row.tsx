"use client";
import { Clock, Check, Star, Weight, Box } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { CatalogImage } from "@/components/catalog-image";
import type { PrintProfile } from "@/core/commerce/types";
export function ProfileRow({ profile, selected, onSelect }: { profile: PrintProfile; selected: boolean; onSelect: (id: string) => void }) {
  const t = useTranslations("Store");
  function select() { onSelect(profile.id); }
  return <Button type="button" variant="ghost" aria-pressed={selected} onClick={select}
    className={cn("h-auto min-h-24 w-full justify-start gap-4 rounded-none border-l-2 border-transparent px-4 py-4 text-left transition-colors duration-200 whitespace-normal motion-reduce:transition-none", selected && "border-l-foreground bg-muted/60")}>
    <span className="relative size-16 shrink-0 overflow-hidden bg-muted">
      {profile.image ? <CatalogImage src={profile.image} alt="" sizes="64px" className="object-cover" /> : <Box className="absolute inset-0 m-auto size-6 text-muted-foreground" />}
    </span>
    <span className="min-w-0 flex-1">
      <span className="flex items-start justify-between gap-2"><span className="line-clamp-2 text-sm font-medium leading-snug">{profile.title}</span>{selected && <Check className="store-confirm mt-0.5 size-4 shrink-0" />}</span>
      <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-normal text-muted-foreground">
        {profile.studio && <span className="font-medium text-foreground">{t("studioProfile")}</span>}
        {profile.seconds > 0 && <span className="inline-flex items-center gap-1"><Clock className="size-3" />{t("hours", { count: Math.round(profile.seconds / 360) / 10 })}</span>}
        {profile.grams > 0 && <span className="inline-flex items-center gap-1"><Weight className="size-3" />{t("grams", { count: profile.grams })}</span>}
        {!!profile.rating && <span className="inline-flex items-center gap-1"><Star className="size-3" />{t("profileRating", { rating: profile.rating, count: profile.ratingCount || 0 })}</span>}
      </span>
    </span>
  </Button>;
}
