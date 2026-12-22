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
      className="fixed inset-0 z-[60] flex overflow-y-auto bg-scrim p-4"
      onMouseDown={(event) => event.target === event.currentTarget && !busy && onClose()}
    >
      <div role="dialog" aria-modal="true" aria-label={title} className="m-auto w-full max-w-lg rounded-xl bg-dark-primary p-6">
        <h2 className="h2-sm [overflow-wrap:anywhere]">{title}</h2>
        <p className="mt-4 text-[19px] font-[650]">{priceLine}</p>
        <div className="mt-2 space-y-2 text-fg-secondary">
          {detailLines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>

        <div className="mt-5 border-t border-dark-subtle pt-5">
          <CheckoutConsents kind={kind} onChange={setConfirmation} />
        </div>

        {error ? <p className="alert mt-4">{error}</p> : null}

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={onClose} disabled={busy} className="btn btn-soft">
            {t("coCancel")}
          </button>
          <button
            type="button"
            disabled={busy || !confirmation}
            onClick={() => confirmation && onConfirm(confirmation)}
            className="btn btn-blue"
          >
            {busy ? t("coOpening") : t("coPay")}
          </button>
        </div>
        {!confirmation ? <p className="mt-3 text-right small">{t("coMustConfirm")}</p> : null}
      </div>
    </div>
  );
}
