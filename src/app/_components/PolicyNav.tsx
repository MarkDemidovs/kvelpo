"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSlide } from "./useSlide";
import type { Lang } from "~/lib/i18n";

const PAGES: Record<Lang, [string, string][]> = {
  en: [["/terms", "Terms"], ["/privacy", "Privacy"], ["/cookies", "Cookies"], ["/data-retention", "Data retention"], ["/consent", "Privacy choices"], ["/withdrawal", "Right of withdrawal"]],
  lv: [["/lv/terms", "Noteikumi"], ["/lv/privacy", "Privātums"], ["/lv/cookies", "Sīkdatnes"], ["/data-retention", "Datu glabāšana (angliski)"], ["/consent", "Privātuma izvēles (angliski)"], ["/lv/withdrawal", "Atteikuma tiesības"]],
};

const ITEM = "flex min-h-[50px] items-center rounded-lg px-[18px] font-semibold max-md:min-h-11 max-md:px-3.5";

export default function PolicyNav({ lang }: { lang: Lang }) {
  const pathname = usePathname();
  const ref = useSlide<HTMLElement>({ remember: `policies-${lang}` });
  return (
    <nav ref={ref} aria-label={lang === "lv" ? "Noteikumi un politikas" : "Policies"} className="slide slide-plain flex max-w-full flex-[1_1_230px] flex-col gap-1 self-start max-md:basis-full max-md:flex-row max-md:flex-wrap">
      {PAGES[lang].map(([href, label]) => (
        <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} data-on={pathname === href} className={`${ITEM} ${pathname === href ? "bg-blue text-white" : "hover:bg-dark-tertiary"}`}>{label}</Link>
      ))}
      <div aria-hidden="true" className="slide-marker slide-fill slide-blue flex flex-col gap-1 max-md:flex-row max-md:flex-wrap">
        {PAGES[lang].map(([href, label]) => <span key={href} className={ITEM}>{label}</span>)}
      </div>
    </nav>
  );
}
