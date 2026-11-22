import "server-only";
import { cookies, headers } from "next/headers";
import { LANG_COOKIE, pickLang, type Lang } from "~/lib/i18n";

/** The visitor's language for this request (cookie, then Accept-Language). */
export async function getLang(): Promise<Lang> {
  const cookieStore = await cookies();
  const headerStore = await headers();
  return pickLang(cookieStore.get(LANG_COOKIE)?.value, headerStore.get("accept-language"));
}
