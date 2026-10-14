"use client";
import { useEffect, useRef, useState } from "react";
export type DetailTab = "description" | "model-files";
export function useModelDetails() {
  const [active, setActive] = useState<DetailTab>("description");
  const tabs = useRef<Partial<Record<DetailTab, HTMLButtonElement | null>>>({});
  useEffect(() => {
    function syncHash() {
      const id = window.location.hash.slice(1);
      if (id === "model-files" || id === "description") {
        setActive(id);
        requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" }));
      }
    }
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);
  function select(id: DetailTab) {
    setActive(id);
    window.history.replaceState(window.history.state, "", `#${id}`);
  }
  function navigate(event: React.KeyboardEvent, id: DetailTab) {
    const ids: DetailTab[] = ["description", "model-files"];
    const index = ids.indexOf(id);
    const next = event.key === "ArrowRight" ? ids[(index + 1) % ids.length] : event.key === "ArrowLeft" ? ids[(index + ids.length - 1) % ids.length] : event.key === "Home" ? ids[0] : event.key === "End" ? ids[ids.length - 1] : undefined;
    if (next) { event.preventDefault(); select(next); tabs.current[next]?.focus(); }
  }
  return { active, select, tabs, navigate };
}
