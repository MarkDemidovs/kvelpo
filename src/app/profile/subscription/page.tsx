"use client";

import { useEffect, useMemo, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import BoostModal from "~/app/_components/BoostModal";
import SignInRequired from "~/app/_components/SignInRequired";
import CheckoutConfirmDialog from "~/app/_components/CheckoutConfirmDialog";
import type { CheckoutConfirmation } from "~/app/_components/CheckoutConsents";
import { useLang, useT } from "~/app/_components/LangProvider";
import WithdrawContract from "~/app/_components/WithdrawContract";
import { fill } from "~/lib/i18n";
import { normalizeMembership, type Membership } from "~/lib/membership";
import {
  BOOST_OPTIONS,
  formatPrice,
  type BoostDays,
  PRICING,
  PRO_YEARLY_PER_MONTH,
  PRO_YEARLY_SAVINGS,
} from "~/lib/pricing";

type Billing = "monthly" | "yearly";

type SessionData = {
  status: string;
  payment_status: string | null;
  subscription: {
    id: string;
    status: string;
    current_period_start: number;
    current_period_end: number;
  } | null;
  amount_total: number | null;
  currency: string | null;
  customer_email: string | null;
  metadata: Record<string, string> | null;
};

type ProfileResponse = {
  membership?: string | null;
  stripeSubscriptionId?: string | null;
  subscriptionStartDate?: string | null;
  subscriptionEndDate?: string | null;
};

type OwnProject = {
  id: number;
  name: string;
  isPublic: boolean;
  boostedUntil?: string | null;
  featured?: boolean;
};

// NEXT_PUBLIC_STRIPE_PRICE_PRO is the original name of the monthly price, still set in production.
const PRICE_PRO_MONTHLY = process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO_MONTHLY ?? process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO;
const PRICE_PRO_YEARLY = process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO_YEARLY;
const BOOST_AVAILABLE = Boolean(process.env.NEXT_PUBLIC_STRIPE_PRICE_BOOST);

/** A new Pro subscription waiting for the confirmation window. */
type PendingPro = { cycle: Billing; priceId: string };

// The 14-day length only shows once its Stripe price is configured.
const BOOST_LENGTHS = BOOST_OPTIONS.filter((option) => option.days === BOOST_OPTIONS[0].days || Boolean(process.env.NEXT_PUBLIC_STRIPE_PRICE_BOOST_14));
const MAX_LINES = 8;
const LINE_COLORS = ["var(--blue)", "var(--coral)", "var(--yellow)", "var(--sky)", "var(--block-navy)"];

function SubscriptionPageContent() {
  const { isLoaded, isSignedIn } = useAuth();
  const t = useT();
  const lang = useLang();
  const formatDate = (date: Date | null) =>
    date ? date.toLocaleDateString(lang === "lv" ? "lv-LV" : "en-US", { year: "numeric", month: "short", day: "numeric" }) : null;
  const searchParams = useSearchParams();
  const [membership, setMembership] = useState<Membership>("free");
  const [billing, setBilling] = useState<Billing>("monthly");
  const [pageLoading, setPageLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [portalLoading, setPortalLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionStatus, setSessionStatus] = useState<SessionData | null>(null);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [boostApplied, setBoostApplied] = useState(false);
  const [subscriptionStart, setSubscriptionStart] = useState<Date | null>(null);
  const [subscriptionEnd, setSubscriptionEnd] = useState<Date | null>(null);
  const [boostPickerOpen, setBoostPickerOpen] = useState(false);
  const [ownProjects, setOwnProjects] = useState<OwnProject[] | null>(null);
  const [pending, setPending] = useState<PendingPro | null>(null);
  const [lines, setLines] = useState<number>(PRICING.freeProjects + 1);
  const [boostDays, setBoostDays] = useState<BoostDays>(BOOST_OPTIONS[0].days);
  const [boosting, setBoosting] = useState<OwnProject | null>(null);

  // Current cycle, inferred from the length of the current billing period.
  const currentCycle: Billing | null = useMemo(() => {
    if (membership !== "pro" || !subscriptionStart || !subscriptionEnd) return null;
    const days = (subscriptionEnd.getTime() - subscriptionStart.getTime()) / (1000 * 60 * 60 * 24);
    return days > 60 ? "yearly" : "monthly";
  }, [membership, subscriptionStart, subscriptionEnd]);

  const daysUntilRenewal = useMemo(() => {
    if (!subscriptionEnd) return null;
    const days = Math.ceil((subscriptionEnd.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return days > 0 ? days : null;
  }, [subscriptionEnd]);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await fetch("/api/profile");
        if (!res.ok) throw new Error("Unable to load profile");
        const data = (await res.json()) as ProfileResponse;
        setMembership(normalizeMembership(data.membership));
        if (data.subscriptionStartDate) setSubscriptionStart(new Date(data.subscriptionStartDate));
        if (data.subscriptionEndDate) setSubscriptionEnd(new Date(data.subscriptionEndDate));
      } catch (err: unknown) {
        console.error(err);
      } finally {
        setPageLoading(false);
      }
    };

    void loadProfile();
  }, []);

  // Back from Stripe Checkout: confirm the session (subscription or Boost).
  useEffect(() => {
    const sessionId = searchParams.get("session_id") ?? searchParams.get("boost_session");
    if (!sessionId) return;
    const isBoost = searchParams.has("boost_session");

    const loadSession = async () => {
      try {
        setSessionError(null);
        const res = await fetch(`/api/stripe/session/${sessionId}`);
        if (!res.ok) {
          const body = await res.text();
          throw new Error(body || `Session lookup failed: ${res.status}`);
        }

        const data = (await res.json()) as SessionData;
        setSessionStatus(data);

        if (data.payment_status === "paid") {
          if (isBoost) setBoostApplied(true);
          else if (data.metadata?.membership === "pro") setMembership("pro");
        }
      } catch (err: unknown) {
        setSessionError(err instanceof Error ? err.message : String(err));
      }
    };

    void loadSession();
  }, [searchParams]);

  const postCheckout = async (payload: Record<string, unknown>) => {
    setError(null);
    try {
      setLoading(true);
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        if (res.status === 401) {
          throw new Error(t("errSignIn"));
        }
        const text = await res.text();
        let message = text;
        try {
          const parsed = JSON.parse(text) as { error?: string };
          if (parsed?.error) message = parsed.error;
        } catch {
          // not JSON, keep raw text
        }
        throw new Error(message || `Checkout creation failed: ${res.status}`);
      }

      const data = (await res.json()) as { url?: string; updated?: boolean };
      if (data?.url) {
        window.location.href = data.url;
        return;
      }

      if (data?.updated) {
        window.location.reload();
        return;
      }

      throw new Error("No checkout URL returned from server.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  const startProCheckout = (cycle: Billing) => {
    const priceId = cycle === "yearly" ? PRICE_PRO_YEARLY : PRICE_PRO_MONTHLY;
    if (!priceId) {
      setError(t("errNotAvailable"));
      return;
    }
    // Someone already on Pro just switches billing period (no new contract), so
    // no confirmation is needed. A new subscription opens the confirmation first.
    if (isPro) {
      void postCheckout({ priceId });
      return;
    }
    setError(null);
    setPending({ cycle, priceId });
  };

  const confirmPurchase = (confirmation: CheckoutConfirmation) => {
    if (!pending) return;
    void postCheckout({ priceId: pending.priceId, confirm: confirmation });
  };

  const openBoostPicker = async () => {
    setBoostPickerOpen(true);
    if (ownProjects) return;
    try {
      const res = await fetch("/api/projects?mode=own&limit=100");
      const data = (await res.json()) as OwnProject[];
      setOwnProjects(Array.isArray(data) ? data : []);
    } catch {
      setOwnProjects([]);
      setError(t("errProjects"));
    }
  };

  const openBillingPortal = async () => {
    setError(null);
    try {
      setPortalLoading(true);
      const res = await fetch("/api/stripe/portal", { method: "POST" });

      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(body?.error ?? `Unable to open billing portal: ${res.status}`);
      }

      const data = (await res.json()) as { url?: string };
      if (data?.url) {
        window.location.href = data.url;
        return;
      }

      throw new Error("No billing portal URL returned from server.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setPortalLoading(false);
    }
  };

  if (isLoaded && !isSignedIn) {
    return <SignInRequired title={t("memSignInTitle")} message={t("memSignInBody")} />;
  }

  const isPro = membership === "pro";
  const needsPro = lines > PRICING.freeProjects;
  const yearly = billing === "yearly";
  const periodWord = yearly ? t("periodYear") : t("periodMonth");
  const isCurrent = needsPro ? isPro && currentCycle === billing : !isPro;
  const planTitle = needsPro ? `Pro, ${formatPrice(yearly ? PRICING.proYearly : PRICING.proMonthly)} ${periodWord}` : fill(t("mbFree"), { price: formatPrice(0) });
  const planNote = needsPro
    ? `${fill(t("mbNeedsPro"), { n: lines })} ${yearly
        ? fill(t("proYearlyNote"), { perMonth: formatPrice(PRO_YEARLY_PER_MONTH), saving: formatPrice(PRO_YEARLY_SAVINGS) })
        : fill(t("proMonthlyNote"), { yearly: formatPrice(PRICING.proYearly), perMonth: formatPrice(PRO_YEARLY_PER_MONTH) }).replace(/^\p{Ll}/u, (letter) => letter.toUpperCase()) + "."}`
    : t(lines === 1 ? "mbFreeOne" : "mbFreeTwo");
  const planButton = needsPro
    ? isCurrent
      ? t("yourCurrentPlan")
      : isPro
        ? t(yearly ? "billingSwitchYearly" : "billingSwitchMonthly")
        : t("upgradePro")
    : isPro
      ? t("switchToFree")
      : t("currentPlan");
  const choosePlan = () => (needsPro ? startProCheckout(billing) : void openBillingPortal());
  const comparison = [
    [t("mbRowProjects"), fill(t("mbRowProjectsFree"), { n: PRICING.freeProjects }), t("mbRowProjectsPro")],
    [t("mbRowViews"), t("mbRowViewsFree"), t("mbRowViewsPro")],
    [t("mbRowPlace"), t("mbRowPlaceFree"), t("mbRowPlacePro")],
    [t("mbRowFilters"), t("mbRowFiltersFree"), t("mbRowFiltersPro")],
    [t("mbRowSupport"), t("mbRowSupportFree"), t("mbRowSupportPro")],
    [t("mbRowBadge"), t("mbNo"), t("mbYes")],
  ];

  return (
    <>
      <div className="wrap pb-24 pt-11">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <h1 className="h1 max-w-[860px]">{t("mbTitle")}</h1>
          <div role="group" aria-label={t("billingPeriod")} className="chips">
            {(["monthly", "yearly"] as const).map((option) => (
              <button key={option} type="button" aria-pressed={billing === option} onClick={() => setBilling(option)} className="chip">
                {option === "monthly" ? t("billingMonthly") : t("billingYearly")}
              </button>
            ))}
          </div>
        </div>

        {sessionStatus ? (
          <div role="status" className="panel mt-8">
            <p className="h4">{boostApplied ? t("boostedTitle") : t("checkoutDone")}</p>
            <p className="mt-2 text-fg-secondary">{boostApplied ? t("mbBoostDone") : t("checkoutOk")}</p>
            <dl className="mt-4 flex flex-wrap gap-x-12 gap-y-3">
              <Fact label={t("paymentStatus")} value={sessionStatus.payment_status ?? t("unknown")} />
              {!boostApplied ? <Fact label={t("subscriptionStatus")} value={sessionStatus.subscription?.status ?? t("pending")} /> : null}
              <Fact label={t("email")} value={sessionStatus.customer_email ?? t("unknown")} />
            </dl>
          </div>
        ) : sessionError ? (
          <div role="alert" className="alert mt-8">
            <p className="font-bold">{t("verifyFailed")}</p>
            <p className="mt-1">{sessionError}</p>
          </div>
        ) : null}

        <div aria-hidden="true" className="mt-11 flex h-[250px] flex-col justify-end gap-[5px]">
          {Array.from({ length: lines }, (_, index) => <span key={index} className="block h-6" style={{ background: LINE_COLORS[index % LINE_COLORS.length] }} />)}
        </div>
        <input type="range" min={1} max={MAX_LINES} step={1} value={lines} onChange={(event) => setLines(Number(event.target.value))} aria-label={t("mbSlider")} className="mt-3.5 h-11 w-full accent-blue" />

        <div className="mt-[18px] flex flex-wrap items-start justify-between gap-x-10 gap-y-6">
          <div aria-live="polite">
            <h2 className="text-[clamp(38px,6vw,84px)] font-bold leading-none tracking-[-0.045em] [font-stretch:114%]">{planTitle}</h2>
            <p className="lead-lg mt-3.5 max-w-[560px]">{planNote}</p>
          </div>
          <button type="button" onClick={choosePlan} disabled={pageLoading || loading || portalLoading || isCurrent} className="btn btn-blue btn-lg">{planButton}</button>
        </div>
        {error && !pending ? <p role="alert" className="alert mt-6">{error}</p> : null}

        {isPro ? (
          <section className="mt-16 flex flex-wrap items-start gap-x-20 gap-y-12">
            <div className="flex-[1_1_360px]">
              <h2 className="h2-sm">{t("yourPro")}</h2>
              <dl className="mb-6 mt-4 flex flex-wrap gap-x-12 gap-y-3">
                {subscriptionStart ? <Fact label={t("started")} value={formatDate(subscriptionStart) ?? ""} /> : null}
                {subscriptionEnd ? <Fact label={t("renews")} value={formatDate(subscriptionEnd) ?? ""} /> : null}
                {daysUntilRenewal !== null ? <Fact label={t("daysLeft")} value={String(daysUntilRenewal)} /> : null}
              </dl>
              <button type="button" onClick={() => void openBillingPortal()} disabled={portalLoading} className="btn btn-soft">{portalLoading ? t("opening") : t("manageBilling")}</button>
            </div>
            <div className="flex-[1_1_420px]"><WithdrawContract /></div>
          </section>
        ) : null}

        <h2 className="h2 mb-4 mt-24">{t("mbTable")}</h2>
        <table className="w-full border-separate border-spacing-0 text-left align-top text-[19px] leading-[1.4] max-md:text-[16px]">
          <thead>
            <tr>
              <td className="w-[32%] border-b border-dark-subtle" />
              <th scope="col" className="w-[32%] border-b border-dark-subtle py-5 pr-4 font-bold">Free</th>
              <th scope="col" className="w-[36%] border-b border-dark-subtle py-5 font-bold text-accent-blue">Pro</th>
            </tr>
          </thead>
          <tbody>
            {comparison.map(([label, free, pro]) => (
              <tr key={label}>
                <th scope="row" className="border-b border-dark-subtle py-5 pr-4 align-top font-[650]">{label}</th>
                <td className="border-b border-dark-subtle py-5 pr-4 align-top text-fg-secondary">{free}</td>
                <td className="border-b border-dark-subtle py-5 align-top font-[650]">{pro}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="band py-24">
        <div className="wrap">
          <h2 className="h2">{t("mbBoostTitle")}</h2>
          <p className="lead mb-9 mt-4 max-w-[580px] !text-[#C6CFE6]">{t("mbBoostBody")}</p>
        </div>
        <div role="group" aria-label={t("bmLength")} className="grid gap-2">
          {BOOST_LENGTHS.map((option) => {
            const on = option.days === boostDays;
            return (
              <button
                key={option.days}
                type="button"
                aria-pressed={on}
                onClick={() => setBoostDays(option.days)}
                className={`min-h-24 min-w-[250px] border-[3px] border-l-0 border-yellow pl-[clamp(18px,4.17vw,60px)] pr-6 text-left text-[26px] font-bold [font-stretch:112%] ${option.days === PRICING.boostLongDays ? "w-full border-r-0" : "w-1/2"} ${on ? "bg-yellow text-navy" : "text-white"}`}
              >
                {fill(t("bmDays"), { n: option.days })}, {formatPrice(option.price)}
              </button>
            );
          })}
        </div>
        <div className="wrap pt-[30px]">
          {!boostPickerOpen ? (
            <button type="button" onClick={() => void openBoostPicker()} disabled={!BOOST_AVAILABLE} className="btn btn-white">{BOOST_AVAILABLE ? t("boostBtn") : t("comingSoon")}</button>
          ) : (
            <>
              <h3 className="h4">{t("pickerTitle")}</h3>
              {ownProjects === null ? (
                <p className="mt-3">{t("pickerLoading")}</p>
              ) : ownProjects.length === 0 ? (
                <p className="mt-3">{t("pickerNone")} <Link href="/new" className="font-[650] underline underline-offset-4">{t("pickerPost")}</Link></p>
              ) : (
                <ul className="mt-3 max-w-[760px]">
                  {ownProjects.map((project) => (
                    <li key={project.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-white/25 py-4">
                      <span className="min-w-0 flex-1">
                        <strong className="block text-[19px] [overflow-wrap:anywhere]">{project.name}</strong>
                        <span className="text-[17px] text-[#C6CFE6]">
                          {!project.isPublic
                            ? t("pickerPrivate")
                            : project.featured && project.boostedUntil
                              ? fill(t("pickerBoostedUntil"), { date: formatDate(new Date(project.boostedUntil)) ?? "" })
                              : t("pickerNotBoosted")}
                        </span>
                      </span>
                      <button type="button" disabled={!project.isPublic} onClick={() => setBoosting(project)} className="btn btn-white">{t("boostShort")}</button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </section>

      <div className="wrap py-11">
        <div className="mx-auto max-w-[76ch] space-y-2 text-center">
          <p className="small">{t("priceTerms")} {t("proPriorityNote")}</p>
          <p className="small">{t("info3Body")}</p>
          <p className="small"><Link href={lang === "lv" ? "/lv/withdrawal" : "/withdrawal"} className="link-inline">{t("wdTitle")}</Link></p>
        </div>
      </div>

      {boosting ? <BoostModal project={boosting} initialDays={boostDays} onClose={() => setBoosting(null)} /> : null}

      {pending ? (
        <CheckoutConfirmDialog
          kind="pro"
          title={t("coTitlePro")}
          priceLine={fill(t("coPricePro"), {
            price: formatPrice(pending.cycle === "yearly" ? PRICING.proYearly : PRICING.proMonthly),
            period: pending.cycle === "yearly" ? t("periodYear") : t("periodMonth"),
          })}
          detailLines={[fill(t("coRenewal"), { period: pending.cycle === "yearly" ? t("coRenewalYear") : t("coRenewalMonth") }), t("coWithdrawalPro")]}
          busy={loading}
          error={error}
          onConfirm={confirmPurchase}
          onClose={() => setPending(null)}
        />
      ) : null}
    </>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="small">{label}</dt>
      <dd className="mt-0.5 text-[19px] font-[650] [overflow-wrap:anywhere]">{value}</dd>
    </div>
  );
}

export default function SubscriptionPage() {
  return (
    <main>
      <Suspense fallback={<div className="min-h-[70vh]" />}>
        <SubscriptionPageContent />
      </Suspense>
    </main>
  );
}
