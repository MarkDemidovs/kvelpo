/**
 * Minimal two-language support (English and Latvian).
 *
 * Only the places the law requires Latvian for are translated: the legal pages
 * (separate /lv/... routes), pricing, checkout and the withdrawal flow. The rest
 * of the app stays in English.
 */
export type Lang = "en" | "lv";

export const LANG_COOKIE = "kvelpo-lang";

export const isLang = (value: unknown): value is Lang => value === "en" || value === "lv";

/** Cookie first, then the browser's preferred language, then English. */
export function pickLang(cookieValue: string | undefined, acceptLanguage: string | null | undefined): Lang {
  if (isLang(cookieValue)) return cookieValue;
  const first = acceptLanguage?.split(",")[0]?.trim().toLowerCase() ?? "";
  return first.startsWith("lv") ? "lv" : "en";
}

/** Replaces {name} placeholders. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
}
