"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Lang } from "~/lib/i18n";
import { dictionary, type DictionaryKey } from "~/lib/dictionary";

const LangContext = createContext<Lang>("en");

export function LangProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);

/** Returns a translate function for the current language. */
export function useT() {
  const lang = useLang();
  return (key: DictionaryKey) => dictionary[lang][key];
}
