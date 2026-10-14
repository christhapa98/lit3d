"use client";
import { useState } from "react";
import type { BuildPart } from "@/core/commerce/types";
export function useBuildChecklist(parts: BuildPart[]) {
  const [checked, setChecked] = useState<string[]>([]);
  function toggle(id: string, value: boolean) { setChecked(current => value ? [...new Set([...current, id])] : current.filter(item => item !== id)); }
  return { checked, toggle, remaining: parts.filter(part => !checked.includes(part.id)) };
}
