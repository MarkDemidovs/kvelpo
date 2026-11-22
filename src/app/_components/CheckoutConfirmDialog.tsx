"use client";

import { useEffect, useState } from "react";
import CheckoutConsents, { type CheckoutConfirmation } from "./CheckoutConsents";
import { useT } from "./LangProvider";

/**
 * Shown before a paid checkout opens: the total price, how renewal and
 * cancellation work, how to withdraw, and the three required tick boxes.
 */
export default function CheckoutConfirmDialog({
  kind,
  title,
  priceLine,
  detailLines,
  busy,
  error,
  onConfirm,
  onClose,
}: {
  kind: "pro" | "boost";
  title: string;
  priceLine: string;
  detailLines: string[];
  busy: boolean;
  error: string | null;
  onConfirm: (confirmation: CheckoutConfirmation) => void;
  onClose: () => void;
}) {
  const t = useT();
  const [confirmation, setConfirmation] = useState<CheckoutConfirmation | null>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-scrim p-4 backdrop-blur-sm sm:items-center"
      onMouseDown={(event) => event.target === event.currentTarget && !busy && onClose()}
    >
      <div role="dialog" aria-modal="true" aria-label={title} className="max-h-full w-full max-w-md overflow-y-auto rounded-3xl bg-dark-primary p-6 shadow-[var(--shadow-card)]">
        <h2 className="text-xl font-bold tracking-tight text-fg">{title}</h2>
        <p className="mt-3 text-[15px] font-semibold text-fg">{priceLine}</p>
        <div className="mt-2 space-y-2 text-sm leading-relaxed text-fg-secondary">
          {detailLines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>

        <div className="mt-5 border-t border-dark-subtle pt-5">
          <CheckoutConsents kind={kind} onChange={setConfirmation} />
        </div>

        {error ? <p className="mt-4 rounded-xl bg-danger-bg p-3 text-sm text-danger">{error}</p> : null}

        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} disabled={busy} className="btn-secondary !px-5 !py-2.5 text-sm">
            {t("coCancel")}
          </button>
          <button
            type="button"
            disabled={busy || !confirmation}
            onClick={() => confirmation && onConfirm(confirmation)}
            className="btn-primary !px-5 !py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? t("coOpening") : t("coPay")}
          </button>
        </div>
        {!confirmation ? <p className="mt-3 text-right text-xs text-dark-muted">{t("coMustConfirm")}</p> : null}
      </div>
    </div>
  );
}
