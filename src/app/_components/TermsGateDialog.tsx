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

  const box = "h-[26px] w-[26px] shrink-0 accent-blue";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="terms-gate-title"
      className="fixed inset-0 z-[100] flex overflow-y-auto bg-scrim p-4"
    >
      <div className="m-auto w-full max-w-lg rounded-xl bg-dark-primary p-7">
        <h2 id="terms-gate-title" className="h2-sm">
          {t("gateTitle")}
        </h2>
        <p className="lead mt-3">{t("gateBody")}</p>

        <div className="mt-6 space-y-4">
          <label className="flex items-start gap-3.5">
            <input type="checkbox" checked={agreed} onChange={(event) => setAgreed(event.target.checked)} className={box} />
            <span>
              {t("gateAgree")}{" "}
              <Link href={`${prefix}/terms`} target="_blank" className="link-inline">
                {t("coTermsLink")}
              </Link>{" "}
              {t("gateAnd")}{" "}
              <Link href={`${prefix}/privacy`} target="_blank" className="link-inline">
                {t("coPrivacyLink")}
              </Link>
              .
            </span>
          </label>

          <fieldset className="space-y-3">
            <legend className="mb-2 font-[650]">{t("gateAgeLegend")}</legend>
            <label className="flex items-center gap-3.5">
              <input type="radio" name="age" checked={age === "teen"} onChange={() => setAge("teen")} className={box} />
              <span>{t("gateAge16")}</span>
            </label>
            <label className="flex items-center gap-3.5">
              <input type="radio" name="age" checked={age === "adult"} onChange={() => setAge("adult")} className={box} />
              <span>{t("gateAge18")}</span>
            </label>
            <p className="small">{t("gateAgeNote")}</p>
          </fieldset>
        </div>

        {error ? <p className="alert mt-4">{error}</p> : null}

        <div className="mt-6 flex flex-wrap items-center gap-3.5">
          <button
            type="button"
            onClick={handleAccept}
            disabled={!agreed || age === null || pending}
            className="btn btn-blue"
          >
            {pending ? t("gateSaving") : t("gateAccept")}
          </button>
          <SignOutButton redirectUrl="/">
            <button type="button" className="btn btn-soft">
              {t("gateDecline")}
            </button>
          </SignOutButton>
        </div>
      </div>
    </div>
  );
}
