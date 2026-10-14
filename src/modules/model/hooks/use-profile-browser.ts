"use client";
import { useState } from "react";
import type { PrintProfile } from "@/core/commerce/types";
import { browseProfiles, type ProfileSort } from "@/modules/model/data/profile-browser";
export function useProfileBrowser(profiles: PrintProfile[], defaultProfileId?: string) {
  const initial = profiles.find(profile => profile.id === defaultProfileId) || profiles.find(profile => profile.isDefault) || profiles[0];
  const [selectedId, setSelectedId] = useState(initial?.id || "");
  const [printer, setPrinter] = useState("");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<ProfileSort>("recommended");
  const [expanded, setExpanded] = useState(false);
  const filtered = browseProfiles(profiles, printer, query, sort);
  function changePrinter(value: string) { setPrinter(value); setExpanded(false); }
  function changeQuery(value: string) { setQuery(value); setExpanded(false); }
  function changeSort(value: ProfileSort) { setSort(value); setExpanded(false); }
  return { selectedId, select: setSelectedId, selected: profiles.find(profile => profile.id === selectedId),
    printer, changePrinter, query, changeQuery, sort, changeSort,
    printers: [...new Set(profiles.flatMap(profile => profile.printers))].sort(),
    visible: expanded ? filtered : filtered.slice(0, 3), count: filtered.length, expanded,
    toggleExpanded: () => setExpanded(value => !value) };
}
