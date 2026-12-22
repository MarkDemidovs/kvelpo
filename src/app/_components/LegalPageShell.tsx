import Link from "next/link";
import type { ReactNode } from "react";
import type { Lang } from "~/lib/i18n";
import PolicyNav from "./PolicyNav";

interface LegalPageShellProps {
  title: string;
  children: ReactNode;
  /** Language of this page; used to offer the other language below. */
  lang?: Lang;
  /** Where the same document lives in the other language. */
  alternateHref?: string;
  /** Something between the title and the text. */
  intro?: ReactNode;
}

export default function LegalPageShell({ title, children, lang = "en", alternateHref, intro }: LegalPageShellProps) {
  return (
    <main lang={lang} className="wrap flex flex-wrap items-start gap-x-20 gap-y-9 pb-28 pt-11">
      <PolicyNav lang={lang} />
      <article className="min-w-0 flex-[999_1_560px] max-md:basis-full">
        <h1 className="h1">{title}</h1>
        {alternateHref ? <Link href={alternateHref} hrefLang={lang === "en" ? "lv" : "en"} className="link mt-3">{lang === "en" ? "Latviski" : "English"}</Link> : null}
        {intro}
        <div className="legal mt-6">{children}</div>
      </article>
    </main>
  );
}
