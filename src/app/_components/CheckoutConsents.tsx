"use client";

import Link from "next/link";
import { useState } from "react";
import { useLang, useT } from "./LangProvider";

/** What the buyer ticked. The checkout API refuses a purchase unless all three are true. */
export type CheckoutConfirmation = { terms: true; age: true; immediate: true };

/**
 * The three tick boxes shown before paying: agree to the Terms and Privacy
 * Policy, "I'm 18 or I have a parent's permission", and the request to start
 * immediately (for Boost this is the waiver of the right of withdrawal once the
 * Boost has been delivered). Calls `onChange` with the confirmation once all are ticked.
 */
export default function CheckoutConsents({
  kind,
  onChange,
}: {
  kind: "pro" | "boost";
  onChange: (confirmation: CheckoutConfirmation | null) => void;
}) {
  const t = useT();
  const lang = useLang();
  const prefix = lang === "lv" ? "/lv" : "";
  const [checked, setChecked] = useState({ terms: false, age: false, immediate: false });

  const update = (key: keyof typeof checked, value: boolean) => {
    const next = { ...checked, [key]: value };
    setChecked(next);
    onChange(next.terms && next.age && next.immediate ? { terms: true, age: true, immediate: true } : null);
  };

  const box = "mt-0.5 h-4 w-4 shrink-0 accent-accent-blue";

  return (
    <div className="space-y-3 text-sm text-fg-secondary">
      <label className="flex items-start gap-3">
        <input type="checkbox" className={box} checked={checked.terms} onChange={(event) => update("terms", event.target.checked)} />
        <span>
          {t("coTermsPre")}{" "}
          <Link href={`${prefix}/terms`} target="_blank" className="text-accent-blue hover:underline">
            {t("coTermsLink")}
          </Link>{" "}
          {t("coTermsAnd")}{" "}
          <Link href={`${prefix}/privacy`} target="_blank" className="text-accent-blue hover:underline">
            {t("coPrivacyLink")}
          </Link>
          .
        </span>
      </label>
      <label className="flex items-start gap-3">
        <input type="checkbox" className={box} checked={checked.age} onChange={(event) => update("age", event.target.checked)} />
        <span>{t("coAge")}</span>
      </label>
      <label className="flex items-start gap-3">
        <input type="checkbox" className={box} checked={checked.immediate} onChange={(event) => update("immediate", event.target.checked)} />
        <span>{kind === "boost" ? t("coWaiverBoost") : t("coImmediatePro")}</span>
      </label>
    </div>
  );
}
