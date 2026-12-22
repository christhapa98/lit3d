"use client";

import { useEffect, useRef, useState } from "react";

// Keeps the active thumbnail visible and reports which edges hide more thumbnails.
export function useThumbnailScroll(selected: number) {
  const list = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: false, end: false });

  function updateEdges() {
    const element = list.current;
    if (!element) return;
    const start = element.scrollTop > 1 || element.scrollLeft > 1;
    const end = element.scrollHeight - element.clientHeight - element.scrollTop > 1
      || element.scrollWidth - element.clientWidth - element.scrollLeft > 1;
    setEdges(current => current.start === start && current.end === end ? current : { start, end });
  }

  useEffect(() => {
    function reveal() {
      const element = list.current;
      const active = element?.children[selected];
      if (!element || !(active instanceof HTMLElement)) return;
      // Scroll the list itself: scrollIntoView would also move the page.
      // Only set the axis in use: a second assignment cancels a smooth scroll in progress.
      if (element.scrollHeight > element.clientHeight) element.scrollTop = active.offsetTop - (element.clientHeight - active.offsetHeight) / 2;
      else element.scrollLeft = active.offsetLeft - (element.clientWidth - active.offsetWidth) / 2;
      updateEdges();
    }
    const frame = requestAnimationFrame(reveal);
    window.addEventListener("resize", reveal);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", reveal);
    };
  }, [selected]);

  return { list, edges, updateEdges };
}
