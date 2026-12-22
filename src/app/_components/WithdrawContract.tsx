"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { COMPANY } from "~/lib/company";
import { fill } from "~/lib/i18n";
import { useLang, useT } from "./LangProvider";

type Check =
  | { state: "loading" }
  | { state: "no_subscription" }
  | { state: "support_needed" }
  | { state: "expired"; deadline: string }
  | { state: "eligible"; deadline: string; refundAmount: number; currency: string };

/**
 * The always-visible "Withdraw from contract" function for Pro. Works for the
 * 14 days after buying Pro: ends the subscription now and refunds the unused
 * part. (Cancelling in Stripe's billing portal is a different thing: that only
 * stops the next renewal.)
 */
export default function WithdrawContract({ showHeading = true }: { showHeading?: boolean }) {
  const { isSignedIn, isLoaded } = useAuth();
  const t = useT();
  const lang = useLang();
  const [check, setCheck] = useState<Check>({ state: "loading" });
  const [confirming, setConfirming] = useState(false);
  const [working, setWorking] = useState(false);
  const [result, setResult] = useState<{ refunded: number; currency: string; refundFailed: boolean } | null>(null);
  const [failed, setFailed] = useState(false);

  const locale = lang === "lv" ? "lv-LV" : "en-GB";
  const money = (cents: number, currency: string) =>
    new Intl.NumberFormat(locale, { style: "currency", currency: currency.toUpperCase() }).format(cents / 100);
  const day = (iso: string) => new Date(iso).toLocaleDateString(locale, { year: "numeric", month: "long", day: "numeric" });

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    const controller = new AbortController();
    fetch("/api/stripe/withdraw", { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<Check>) : Promise.reject(new Error(String(res.status)))))
      .then(setCheck)
      .catch(() => setCheck({ state: "no_subscription" }));
    return () => controller.abort();
  }, [isLoaded, isSignedIn]);

  const withdraw = async () => {
    setWorking(true);
    setFailed(false);
    try {
      const res = await fetch("/api/stripe/withdraw", { method: "POST" });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; refunded?: number; currency?: string; refundFailed?: boolean } | null;
      if (!res.ok || !data?.ok) throw new Error("failed");
      setResult({ refunded: data.refunded ?? 0, currency: data.currency ?? "eur", refundFailed: Boolean(data.refundFailed) });
      setConfirming(false);
    } catch {
      setFailed(true);
    } finally {
      setWorking(false);
    }
  };

  const shell = "text-fg";
  const heading = showHeading ? <h2 className="h2-sm mb-3">{t("wdTitle")}</h2> : null;

  if (!isLoaded) return null;
  if (!isSignedIn) {
    return (
      <div className={shell}>
        {heading}
        <p className="mt-2 max-w-[62ch] text-fg-secondary">{t("wdNeedSignIn")}</p>
      </div>
    );
  }

  if (result) {
    const refundText = result.refundFailed
      ? fill(t("wdFailed"), { email: COMPANY.legalEmail })
      : result.refunded > 0
        ? fill(t("wdDoneRefund"), { amount: money(result.refunded, result.currency) })
        : t("wdDoneNoRefund");
    return (
      <div className={`${shell} panel`}>
        {heading}
        <p className="mt-2 text-sm text-fg">{fill(t("wdDone"), { refund: refundText })}</p>
      </div>
    );
  }

  if (check.state === "loading") {
    return (
      <div className={shell}>
        {heading}
        <p className="mt-2 max-w-[62ch] text-fg-secondary">{t("wdLoading")}</p>
      </div>
    );
  }

  return (
    <div className={shell}>
      {heading}
      <p className="mt-2 max-w-[62ch] text-fg-secondary">{t("wdIntro")}</p>

      {check.state === "no_subscription" ? <p className="mt-3 max-w-[62ch] text-fg-secondary">{t("wdNoPro")}</p> : null}
      {check.state === "expired" ? <p className="mt-3 max-w-[62ch] text-fg-secondary">{fill(t("wdEnded"), { date: day(check.deadline) })}</p> : null}
      {check.state === "support_needed" ? (
        <p className="mt-3 max-w-[62ch] text-fg-secondary">{fill(t("wdSupportNeeded"), { email: COMPANY.legalEmail })}</p>
      ) : null}

      {check.state === "eligible" ? (
        <>
          <p className="mt-3 max-w-[62ch] text-fg-secondary">{fill(t("wdOpenUntil"), { date: day(check.deadline) })}</p>
          {!confirming ? (
            <button type="button" onClick={() => setConfirming(true)} className="btn-secondary mt-4 !px-5 !py-2.5 text-sm">
              {t("wdButton")}
            </button>
          ) : (
            <div className="mt-4 panel max-w-[640px]">
              <p className="text-[19px] font-[650]">{t("wdConfirmTitle")}</p>
              <p className="mt-2 max-w-[62ch] text-fg-secondary">
                {check.refundAmount > 0
                  ? fill(t("wdConfirmBody"), { amount: money(check.refundAmount, check.currency) })
                  : t("wdConfirmBodyNone")}
              </p>
              {failed ? <p className="mt-3 font-bold text-danger">{fill(t("wdFailed"), { email: COMPANY.legalEmail })}</p> : null}
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => void withdraw()}
                  disabled={working}
                  className="btn btn-blue"
                >
                  {working ? t("wdWorking") : t("wdConfirmBtn")}
                </button>
                <button type="button" onClick={() => setConfirming(false)} disabled={working} className="btn btn-soft">
                  {t("wdKeep")}
                </button>
              </div>
            </div>
          )}
        </>
      ) : null}

      <p className="mt-4">
        <Link href={lang === "lv" ? "/lv/withdrawal" : "/withdrawal"} className="link-inline">
          {t("wdModelLink")}
        </Link>
      </p>
    </div>
  );
}
