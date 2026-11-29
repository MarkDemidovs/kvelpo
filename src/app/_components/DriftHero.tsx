import type { ReactNode } from "react";

/** Skills that drift behind the hero; one word per row is tinted blue. */
const HERO_ROWS = [
  ["Game Design", "Branding", "Backend", "Illustration", "Video"],
  ["UX Research", "Sound", "Photography", "Frontend", "Pitch Decks"],
  ["Mobile Apps", "Copywriting", "Data", "Community", "Animation"],
  ["Marketing", "UI Design", "3D Art", "Hardware", "Music"],
];
const HERO_HIGHLIGHT = [0, 1, 1, 2];

/** Classes for the two hero buttons, so callers can pass links or buttons. */
export const HERO_PRIMARY = "btn-primary sm:!h-14 sm:!px-7 sm:text-[17px]";
export const HERO_SECONDARY = "btn-secondary bg-dark-primary sm:!h-14 sm:!px-7 sm:text-[17px]";

/**
 * "Find people to build with." hero, with rows of skills drifting slowly behind it.
 * Used on the signed-in home and the public landing page.
 */
export default function DriftHero({ greeting, actions }: { greeting?: string | null; actions: ReactNode }) {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex select-none flex-col justify-center gap-3 opacity-70 sm:gap-[18px] sm:opacity-100"
        style={{
          maskImage: "linear-gradient(90deg, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0.28) 46%, #000 80%)",
          WebkitMaskImage: "linear-gradient(90deg, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0.28) 46%, #000 80%)",
        }}
      >
        {HERO_ROWS.map((row, rowIndex) => (
          <div
            key={rowIndex}
            className={`hero-drift-${rowIndex} flex w-max gap-10 pr-10 sm:gap-16 sm:pr-16`}
            style={{ marginLeft: `${-rowIndex * 140}px` }}
          >
            {/* Two copies so the -50% loop is seamless. */}
            {[...row, ...row].map((word, index) => (
              <span
                key={`${word}-${index}`}
                className={`whitespace-nowrap text-[56px] font-extrabold leading-none tracking-[-0.045em] sm:text-[84px] lg:text-[108px] ${
                  word === row[HERO_HIGHLIGHT[rowIndex]!] ? "hero-word-hot" : "hero-word"
                }`}
              >
                {word}
              </span>
            ))}
          </div>
        ))}
      </div>

      <div className="relative mx-auto max-w-6xl px-4 pb-14 pt-6 sm:px-6 sm:pb-24 sm:pt-24 lg:px-8 lg:pt-32">
        {greeting ? <p className="text-[15px] text-fg-secondary sm:text-[17px]">{greeting}</p> : null}
        <h1 className="mt-4 max-w-4xl text-[44px] font-extrabold leading-[1.05] tracking-[-0.04em] text-fg sm:text-[64px] lg:text-[76px]">
          Find people to build with.
        </h1>
        <p className="mt-6 max-w-[580px] text-[17px] leading-relaxed text-fg-secondary sm:text-[20px] sm:leading-8">
          Share your project idea and choose who joins your team, or apply to help with someone else&apos;s. Free for everyone.
        </p>
        <div className="mt-9 flex flex-wrap gap-3.5">{actions}</div>
      </div>
    </section>
  );
}
