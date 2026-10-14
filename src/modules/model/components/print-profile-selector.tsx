"use client";

import { useTranslations } from "next-intl";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { PrintProfile } from "@/core/commerce/types";

export function PrintProfileSelector({ profiles, selectedId, onSelect }: {
  profiles: PrintProfile[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const t = useTranslations("Store");
  function select(value: string | null) { if (value) onSelect(value); }
  return <div>
    <Label htmlFor="order-profile">{t("printProfile")}</Label>
    <Select value={selectedId} onValueChange={select} disabled={!profiles.length}>
      <SelectTrigger id="order-profile" className="mt-2 w-full rounded-md data-[size=default]:h-11">
        <SelectValue>{profiles.find(profile => profile.id === selectedId)?.title || t("noProfiles")}</SelectValue>
      </SelectTrigger>
      <SelectContent>{profiles.map(profile => <SelectItem key={profile.id} value={profile.id}>{profile.title}</SelectItem>)}</SelectContent>
    </Select>
  </div>;
}
