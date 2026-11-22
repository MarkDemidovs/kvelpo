"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { setLangAction } from "~/app/actions/lang";
import type { Lang } from "~/lib/i18n";
import { useLang } from "./LangProvider";

const labels: Record<Lang, string> = { en: "English", lv: "Latviešu" };

/** Footer switch between English and Latvian. Sets a functional cookie only when clicked. */
export default function LanguageSwitch() {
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

  return (
    <div className="flex items-center gap-2" role="group" aria-label="Language">
      {(["en", "lv"] as const).map((lang, index) => (
        <span key={lang} className="flex items-center gap-2">
          {index > 0 ? <span aria-hidden="true" className="text-dark-muted">/</span> : null}
          <button
            type="button"
            onClick={() => pick(lang)}
            disabled={pending}
            aria-pressed={lang === current}
            lang={lang}
            className={lang === current ? "font-semibold text-fg" : "hover:text-fg"}
          >
            {labels[lang]}
          </button>
        </span>
      ))}
    </div>
  );
}
