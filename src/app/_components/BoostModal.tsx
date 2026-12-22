"use client";

import { useEffect, useId, useState } from "react";
import { BOOST_OPTIONS, formatPrice, type BoostDays } from "~/lib/pricing";
import { fill } from "~/lib/i18n";
import CheckoutConsents, { type CheckoutConfirmation } from "./CheckoutConsents";
import { useT } from "./LangProvider";

export interface BoostableProject {
  id: number;
  name: string;
}

/** One-time Stripe payment that puts the project at the top of Explore: pick a length, tick the boxes, pay. */
export function BoostForm({ project, initialDays = BOOST_OPTIONS[0].days, headingId, onCancel, onBusyChange }: { project: BoostableProject; initialDays?: BoostDays; headingId?: string; onCancel?: () => void; onBusyChange?: (busy: boolean) => void }) {
  const t = useT();
  const [confirmation, setConfirmation] = useState<CheckoutConfirmation | null>(null);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [days, setDays] = useState<BoostDays>(initialDays);
  const available = Boolean(process.env.NEXT_PUBLIC_STRIPE_PRICE_BOOST);
  // The 14-day length only shows once its Stripe price is configured.
  const options = BOOST_OPTIONS.filter((option) => option.days === BOOST_OPTIONS[0].days || Boolean(process.env.NEXT_PUBLIC_STRIPE_PRICE_BOOST_14));
  const chosen = options.find((option) => option.days === days) ?? options[0]!;

  const pay = async () => {
    if (!confirmation) return;
    setError(null);
    setPaying(true);
    onBusyChange?.(true);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "boost", projectId: project.id, days: chosen.days, confirm: confirmation }),
      });
      const data = (await res.json().catch(() => null)) as { url?: string; error?: string } | null;
      if (!res.ok || !data?.url) throw new Error(data?.error ?? t("bmGenericError"));
      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setPaying(false);
      onBusyChange?.(false);
    }
  };

  return (
    <>
      <h2 id={headingId} className="h2-sm [overflow-wrap:anywhere]">{fill(t("coTitleBoost"), { name: project.name })}</h2>
      <p className="lead mb-[22px] mt-3.5">{fill(t("bmBody"), { name: project.name })}</p>
      <div role="group" aria-label={t("bmLength")} className="chips">
        {options.map((option) => (
          <button key={option.days} type="button" aria-pressed={option.days === chosen.days} onClick={() => setDays(option.days)} className="chip">
            {fill(t("bmDays"), { n: option.days })}, {formatPrice(option.price)}
          </button>
        ))}
      </div>
      <div className="mb-[26px] mt-[26px]">
        <CheckoutConsents kind="boost" onChange={setConfirmation} />
      </div>
      {error ? <p role="alert" className="alert mb-4">{error}</p> : null}
      <button type="button" onClick={() => void pay()} disabled={paying || !available || !confirmation} className="btn btn-blue btn-lg w-full">
        {available ? (paying ? t("coOpening") : fill(t("bmPay"), { price: formatPrice(chosen.price) })) : t("comingSoon")}
      </button>
      <p className="small mt-3">{confirmation || !available ? t("bmNote") : t("coMustConfirm")}</p>
      {onCancel ? <button type="button" onClick={onCancel} disabled={paying} className="link mt-1">{t("coCancel")}</button> : null}
    </>
  );
}

/** The same form as a window on top of the page. */
export default function BoostModal({ project, initialDays, onClose }: { project: BoostableProject; initialDays?: BoostDays; onClose: () => void }) {
  const headingId = useId();
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !paying) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, paying]);

  return (
    <div className="fixed inset-0 z-[60] flex overflow-y-auto bg-scrim p-4" onMouseDown={(event) => event.target === event.currentTarget && !paying && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby={headingId} className="m-auto w-full max-w-lg rounded-xl bg-dark-primary p-6">
        <BoostForm project={project} initialDays={initialDays} headingId={headingId} onCancel={onClose} onBusyChange={setPaying} />
      </div>
    </div>
  );
}
