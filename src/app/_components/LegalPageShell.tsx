import Link from "next/link";
import type { ReactNode } from "react";
import type { Lang } from "~/lib/i18n";

interface LegalPageShellProps {
  title: string;
  children: ReactNode;
  /** Language of this page; used to offer the other language below. */
  lang?: Lang;
  /** Where the same document lives in the other language. */
  alternateHref?: string;
}

export default function LegalPageShell({ title, children, lang = "en", alternateHref }: LegalPageShellProps) {
  return (
    <main lang={lang} className="mx-auto max-w-4xl px-6 py-16 bg-dark-primary">
      <div className="card-raised p-9">
        <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
          <h1 className="text-3xl font-bold tracking-tight text-fg">{title}</h1>
          {alternateHref ? (
            <Link href={alternateHref} hrefLang={lang === "en" ? "lv" : "en"} className="btn-secondary !px-4 !py-2 text-sm">
              {lang === "en" ? "Latviski" : "English"}
            </Link>
          ) : null}
        </div>
        <div className="space-y-8 text-fg-secondary">{children}</div>
      </div>
    </main>
  );
}
