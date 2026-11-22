"use server";

import { cookies } from "next/headers";
import { LANG_COOKIE, isLang } from "~/lib/i18n";

/** Remembers the language the visitor picked (a functional cookie, set only on request). */
export async function setLangAction(lang: string): Promise<void> {
  if (!isLang(lang)) return;
  const cookieStore = await cookies();
  cookieStore.set(LANG_COOKIE, lang, {
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
  });
}
