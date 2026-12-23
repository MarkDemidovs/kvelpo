"use client";

import { useCallback, useLayoutEffect, useRef } from "react";

/** Where a marker was on the page someone just left, so it can slide on from there. */
const left = new Map<string, { place: string; at: number }>();

/**
 * Moves the `.slide-marker` inside the returned element to the child with data-on="true".
 * A line is moved with transform. A fill is a second copy of the whole list, cut to the
 * chosen item with clip-path. Until it is measured, the chosen item shows its own colours.
 */
export function useSlide<T extends HTMLElement>({ line, remember }: { line?: "top" | "under"; remember?: string } = {}) {
  const ref = useRef<T>(null);
  const last = useRef<{ place: string; x: number; y: number } | null>(null);

  const move = useCallback(
    (still: boolean) => {
      const box = ref.current;
      const marker = box?.querySelector<HTMLElement>(":scope > .slide-marker");
      if (!box || !marker || box.offsetWidth === 0) return;
      const target = box.querySelector<HTMLElement>('[data-on="true"]');
      if (!target) {
        marker.style.opacity = "0";
        last.current = null;
        return;
      }
      const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = target;
      const place = line
        ? `translate(${x}px, ${y + (line === "under" ? h / 2 + 16 : 0)}px) scaleX(${w / 100})`
        : `inset(${y}px ${box.clientWidth - x - w}px ${box.clientHeight - y - h}px ${x}px round 8px)`;
      const property = line ? "transform" : "clipPath";
      if (last.current?.place === place) return;

      // The same list on the page before this one: start where its marker was.
      const before = !last.current && remember ? left.get(remember) : undefined;
      const from = before && Date.now() - before.at < 4000 ? before.place : null;
      // In a list of several rows the marker would cross other items, so it fades instead.
      const otherRow = !line && last.current !== null && last.current.x !== x && last.current.y !== y;
      const jump = still || otherRow || (!last.current && !from);
      if (jump || from) marker.style.transition = "none";
      if (from) {
        marker.style[property] = from;
        void marker.offsetWidth;
        marker.style.transition = "";
      }
      marker.style[property] = place;
      marker.style.opacity = "1";
      if (jump) {
        void marker.offsetWidth;
        marker.style.transition = "";
      }
      if (otherRow && !still) marker.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: "ease" });
      last.current = { place, x, y };
      box.dataset.ready = "true";
    },
    [line, remember],
  );

  // After every render: the chosen item, or its size, may have changed.
  useLayoutEffect(() => move(false));

  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) return;
    const observer = new ResizeObserver(() => move(true));
    observer.observe(box);
    void document.fonts?.ready.then(() => move(true));
    return () => {
      observer.disconnect();
      if (remember && last.current) left.set(remember, { place: last.current.place, at: Date.now() });
    };
  }, [move, remember]);

  return ref;
}
