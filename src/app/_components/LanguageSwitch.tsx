"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { setLangAction } from "~/app/actions/lang";
import type { Lang } from "~/lib/i18n";
import { useLang } from "./LangProvider";

const labels: Record<Lang, string> = { en: "English", lv: "Latviešu" };

function useLangSwitch() {
  const current = useLang();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const pick = (lang: Lang) => {
    if (lang === current) return;
    startTransition(async () => {
      await setLangAction(lang);
      router.refresh();
    });
  };
  return { current, pending, pick };
}

/** The same switch as chips, for settings. */
export function LanguageChips() {
  const { current, pending, pick } = useLangSwitch();
  return (
    <div className="chips" role="group" aria-label="Language">
      {(["en", "lv"] as const).map((lang) => (
        <button key={lang} type="button" onClick={() => pick(lang)} disabled={pending} aria-pressed={lang === current} lang={lang} className="chip">{labels[lang]}</button>
      ))}
    </div>
  );
}

/** Footer switch between English and Latvian. Sets a functional cookie only when clicked. */
export default function LanguageSwitch() {
  const { current, pending, pick } = useLangSwitch();

  return (
    <div className="flex items-start gap-1.5" role="group" aria-label="Language">
      {(["en", "lv"] as const).map((lang, index) => (
        <span key={lang} className="flex items-center gap-1.5">
          {index > 0 ? <span aria-hidden="true">/</span> : null}
          <button
            type="button"
            onClick={() => pick(lang)}
            disabled={pending}
            aria-pressed={lang === current}
            lang={lang}
            className={lang === current ? "font-bold text-white" : "hover:text-white"}
          >
            {labels[lang]}
          </button>
        </span>
      ))}
    </div>
  );
}
