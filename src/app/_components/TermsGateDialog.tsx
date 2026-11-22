"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { SignOutButton } from "@clerk/nextjs";
import { acceptTermsAction } from "~/app/actions/terms";
import { LEGAL_PATHS } from "~/lib/legal";
import { useLang, useT } from "./LangProvider";

export default function TermsGateDialog() {
  const pathname = usePathname();
  const router = useRouter();
  const t = useT();
  const lang = useLang();
  const prefix = lang === "lv" ? "/lv" : "";
  const [agreed, setAgreed] = useState(false);
  // "adult" = 18 or older, "teen" = 16 or 17; younger people can't use kvelpo.
  const [age, setAge] = useState<"adult" | "teen" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // Let people read the documents they're being asked to accept.
  if (LEGAL_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`))) {
    return null;
  }

  const handleAccept = () => {
    setError(null);
    startTransition(async () => {
      try {
        await acceptTermsAction({ age16: true, adult: age === "adult" });
        router.refresh();
      } catch {
        setError(t("gateError"));
      }
    });
  };

  const box = "mt-0.5 h-4 w-4 shrink-0 accent-accent-blue";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="terms-gate-title"
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-scrim p-4 backdrop-blur-sm"
    >
      <div className="card-raised my-auto w-full max-w-md p-7">
        <p className="label-eyebrow">{t("gateEyebrow")}</p>
        <h2 id="terms-gate-title" className="mt-3 text-2xl font-bold tracking-tight text-fg">
          {t("gateTitle")}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-fg-secondary">{t("gateBody")}</p>

        <div className="mt-5 space-y-3 text-sm text-fg-secondary">
          <label className="flex items-start gap-3">
            <input type="checkbox" checked={agreed} onChange={(event) => setAgreed(event.target.checked)} className={box} />
            <span>
              {t("gateAgree")}{" "}
              <Link href={`${prefix}/terms`} target="_blank" className="text-accent-blue hover:underline">
                {t("coTermsLink")}
              </Link>{" "}
              {t("gateAnd")}{" "}
              <Link href={`${prefix}/privacy`} target="_blank" className="text-accent-blue hover:underline">
                {t("coPrivacyLink")}
              </Link>
              .
            </span>
          </label>

          <fieldset className="space-y-2">
            <legend className="mb-1 text-fg">{t("gateAgeLegend")}</legend>
            <label className="flex items-center gap-3">
              <input type="radio" name="age" checked={age === "teen"} onChange={() => setAge("teen")} className={box} />
              <span>{t("gateAge16")}</span>
            </label>
            <label className="flex items-center gap-3">
              <input type="radio" name="age" checked={age === "adult"} onChange={() => setAge("adult")} className={box} />
              <span>{t("gateAge18")}</span>
            </label>
            <p className="text-xs text-dark-muted">{t("gateAgeNote")}</p>
          </fieldset>
        </div>

        {error ? <p className="mt-4 rounded-md bg-danger-bg p-3 text-sm text-danger">{error}</p> : null}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleAccept}
            disabled={!agreed || age === null || pending}
            className="btn-primary !px-6 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pending ? t("gateSaving") : t("gateAccept")}
          </button>
          <SignOutButton redirectUrl="/">
            <button type="button" className="btn-secondary !px-5 text-sm">
              {t("gateDecline")}
            </button>
          </SignOutButton>
        </div>
      </div>
    </div>
  );
}
