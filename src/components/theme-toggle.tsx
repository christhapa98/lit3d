"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { Sun, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";

const emptySubscribe = () => () => {};

export function ThemeToggle() {
  const t = useTranslations("ThemeToggle");
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const isDark = mounted && resolvedTheme === "dark";
  const label = t(isDark ? "light" : "dark");
  return (
    <Button type="button" variant="outline" size="icon" disabled={!mounted}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="size-11 rounded-md motion-reduce:transition-none" title={label} aria-label={label}>
      {mounted && (isDark ? <Sun /> : <Moon />)}
    </Button>
  );
}
