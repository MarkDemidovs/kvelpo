"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";

const HOLD_MS = 2000; // the same as .hold-fill in globals.css

/**
 * Deletes only after two seconds of holding, with the mouse, a finger, Enter or
 * Space. A screen reader can't hold, so its click asks for a second press.
 */
export default function HoldButton({ onHeld, busy, children, className = "" }: { onHeld: () => void; busy: boolean; children: string; className?: string }) {
  const [state, setState] = useState<"idle" | "holding" | "asking" | "done">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);
  // It didn't work, so it can be held again.
  useEffect(() => {
    if (!busy) setState((current) => (current === "done" ? "idle" : current));
  }, [busy]);

  const finish = () => {
    timer.current = null;
    setState("done");
    onHeld();
  };
  const start = () => {
    if (busy || timer.current) return;
    timer.current = setTimeout(finish, HOLD_MS);
    setState("holding");
  };
  const stop = () => {
    if (!timer.current) return;
    clearTimeout(timer.current);
    timer.current = null;
    setState("idle");
  };

  return (
    <div className={`flex flex-wrap items-center gap-x-4 gap-y-2.5 ${className}`}>
      <button
        type="button"
        disabled={busy}
        data-on={state === "holding" || state === "done"}
        className="btn hold-btn"
        onPointerDown={(event) => event.button === 0 && start()}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
        onBlur={stop}
        onContextMenu={(event: MouseEvent) => event.preventDefault()}
        onKeyDown={(event: KeyboardEvent) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          if (!event.repeat) start();
        }}
        onKeyUp={(event: KeyboardEvent) => {
          if (event.key === " ") event.preventDefault();
          stop();
        }}
        onClick={(event) => {
          if (event.detail !== 0 || busy || state === "holding" || state === "done") return;
          if (state === "asking") finish();
          else setState("asking");
        }}
      >
        {children}
        <span aria-hidden="true" className="hold-fill">{children}</span>
      </button>
      <span role="status">{busy ? "Deleting..." : state === "asking" ? "Press again to delete." : "Hold it for 2 seconds. Let go to stop."}</span>
    </div>
  );
}
