"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";

/** Lets a button lean up to 7px towards the mouse. Not on touch, and not with reduced motion. */
export default function Magnetic({ children, className = "" }: { children: ReactNode; className?: string }) {
  const spring = useRef({ x: 0, y: 0, vx: 0, vy: 0, toX: 0, toY: 0, frame: 0, last: 0 });

  useEffect(() => {
    const state = spring.current;
    return () => cancelAnimationFrame(state.frame);
  }, []);

  const pull = (area: HTMLElement, toX: number, toY: number) => {
    const button = area.firstElementChild as HTMLElement | null;
    const s = spring.current;
    s.toX = toX;
    s.toY = toY;
    if (!button || s.frame) return;
    s.last = performance.now();
    const step = (now: number) => {
      const d = Math.min(0.032, Math.max(0.001, (now - s.last) / 1000));
      s.last = now;
      s.vx += ((s.toX - s.x) * 170 - s.vx * 22) * d;
      s.vy += ((s.toY - s.y) * 170 - s.vy * 22) * d;
      s.x += s.vx * d;
      s.y += s.vy * d;
      const resting = Math.abs(s.toX - s.x) + Math.abs(s.toY - s.y) + Math.abs(s.vx) + Math.abs(s.vy) < 0.05;
      if (resting) {
        s.x = s.toX;
        s.y = s.toY;
      }
      button.style.translate = `${s.x.toFixed(2)}px ${s.y.toFixed(2)}px`;
      s.frame = resting ? 0 : requestAnimationFrame(step);
    };
    s.frame = requestAnimationFrame(step);
  };

  const follow = (event: PointerEvent<HTMLSpanElement>) => {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = event.currentTarget.getBoundingClientRect();
    pull(event.currentTarget, ((event.clientX - box.left) / box.width - 0.5) * 14, ((event.clientY - box.top) / box.height - 0.5) * 12);
  };

  return <span className={`inline-block ${className}`} onPointerMove={follow} onPointerLeave={(event) => pull(event.currentTarget, 0, 0)}>{children}</span>;
}
