"use client";

import { useRef, type TouchEvent } from "react";

const minimumDistance = 40;

export function useSwipe(onPrevious: () => void, onNext: () => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  function onTouchStart(event: TouchEvent) {
    const touch = event.touches[0];
    // A second finger means pinch zoom, not a swipe.
    start.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
  }
  function onTouchEnd(event: TouchEvent) {
    if (!start.current) return;
    const touch = event.changedTouches[0];
    const x = touch.clientX - start.current.x, y = touch.clientY - start.current.y;
    start.current = null;
    if (Math.abs(x) < minimumDistance || Math.abs(x) <= Math.abs(y)) return;
    if (x > 0) onPrevious();
    else onNext();
  }
  function onTouchCancel() { start.current = null; }
  return { onTouchStart, onTouchEnd, onTouchCancel };
}
