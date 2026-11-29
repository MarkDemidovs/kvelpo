"use client";

import { SignInButton } from "@clerk/nextjs";
import Link from "next/link";
import type { ReactNode } from "react";
import { formatPrice, PRICING } from "~/lib/pricing";
import { fill } from "~/lib/i18n";
import Reveal from "../Reveal";
import DriftHero, { HERO_PRIMARY, HERO_SECONDARY } from "../DriftHero";
import { useT } from "../LangProvider";

/** Opens the sign-in modal, then drops the visitor straight into "create a project". */
function PostIdeaButton({ className = "btn-primary", children = "Post your idea" }: { className?: string; children?: ReactNode }) {
  return (
    <SignInButton mode="modal" forceRedirectUrl="/?create=true">
      <button type="button" className={className}>
        {children}
      </button>
    </SignInButton>
  );
}

const Check = () => (
  <svg className="mt-0.5 h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2.4} viewBox="0 0 24 24">
    <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ------------------------------------------------------------- audience */

function Audience() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-20">
      <div className="grid gap-4 md:grid-cols-2">
        <Reveal className="flex min-h-[340px] flex-col rounded-3xl border border-dark-subtle bg-dark-card p-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-dark-muted">For creators</p>
          <h2 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-fg">Have an idea? Post it and pick your team.</h2>
          <ul className="mt-5 space-y-2 text-sm text-fg-secondary">
            {["List the roles you need and how many people", "Review applicants and choose who joins", "Get a team chat the moment someone joins"].map((line) => (
              <li key={line} className="flex gap-2.5">
                <span className="text-success">
                  <Check />
                </span>
                {line}
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-8">
            <PostIdeaButton>Post a project</PostIdeaButton>
          </div>
        </Reveal>

        <Reveal className="flex min-h-[340px] flex-col rounded-3xl bg-accent-blue p-8 text-accent-fg">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/70">For builders</p>
          <h2 className="mt-3 text-3xl font-bold leading-tight tracking-tight">Have a skill? Join something worth building.</h2>
          <ul className="mt-5 space-y-2 text-sm text-white/85">
            {["Browse projects by the skills they need", "Apply with a short message", "Hear back from the person running it"].map((line) => (
              <li key={line} className="flex gap-2.5">
                <Check />
                {line}
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-8">
            <Link href="/projects" className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-[15px] font-semibold text-black transition hover:-translate-y-0.5">
              Find a project
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------- how it works */

function HowItWorks() {
  const steps = [
    { n: "1", title: "Post your idea", body: "Describe what you're building and list the roles you need. It takes about two minutes." },
    { n: "2", title: "Pick your team", body: "People apply with a short message. You look at their profiles and choose who joins." },
    { n: "3", title: "Build together", body: "Your team gets a shared chat right away, so the work can start the same day." },
  ];

  return (
    <section id="how-it-works" className="bg-dark-secondary py-20">
      <div className="mx-auto max-w-6xl px-4">
        <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h2 className="text-4xl font-bold tracking-tight text-fg sm:text-5xl">How it works</h2>
          <p className="max-w-[16rem] text-sm text-fg-secondary">From idea to team in three steps. No experience needed.</p>
        </Reveal>
        <div className="mt-10 grid gap-8 sm:grid-cols-3">
          {steps.map((step) => (
            <Reveal key={step.n} className="border-t border-dark pt-5">
              <p className="text-7xl font-bold leading-none text-dark-muted/50">{step.n}</p>
              <h3 className="mt-6 text-lg font-semibold text-fg">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-fg-secondary">{step.body}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- bento */

const BAR_HEIGHTS = [28, 40, 34, 52, 46, 70, 100];

function Bento() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20">
      <Reveal>
        <h2 className="text-4xl font-bold tracking-tight text-fg sm:text-5xl">Everything a new team needs</h2>
      </Reveal>

      <div className="mt-10 grid gap-4 md:grid-cols-3">
        <Reveal className="flex flex-col rounded-3xl bg-dark-secondary p-7 md:col-span-2">
          <h3 className="text-lg font-semibold text-fg">Team chat, built in</h3>
          <p className="mt-1.5 max-w-md text-sm text-fg-secondary">
            Every project gets its own chat the moment someone joins. No Discord server, no group chat full of strangers.
          </p>
          <div className="mt-6 space-y-3">
            <div>
              <p className="mb-1 text-[11px] text-dark-muted">Sara K.</p>
              <span className="inline-block rounded-2xl rounded-bl-md bg-dark-primary px-3.5 py-2 text-sm text-fg">
                Just pushed the new onboarding screens
              </span>
            </div>
            <div className="text-right">
              <p className="mb-1 text-[11px] text-dark-muted">You</p>
              <span className="inline-block rounded-2xl rounded-br-md bg-accent-blue px-3.5 py-2 text-sm text-accent-fg">
                Looks great, testing now
              </span>
            </div>
          </div>
        </Reveal>

        <Reveal className="rounded-3xl bg-dark-secondary p-7">
          <h3 className="text-lg font-semibold text-fg">Roles, not job posts</h3>
          <p className="mt-1.5 text-sm text-fg-secondary">Say exactly who you need and how many.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {[
              { label: "Designer · 2 open", solid: true },
              { label: "Developer · 1 open", solid: false },
              { label: "Marketer · 1 open", solid: false },
              { label: "Writer · 1 open", solid: false },
            ].map((chip) => (
              <span
                key={chip.label}
                className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                  chip.solid ? "bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)]" : "border border-dark-subtle bg-dark-primary text-fg"
                }`}
              >
                {chip.label}
              </span>
            ))}
          </div>
        </Reveal>

        <Reveal className="rounded-3xl bg-dark-secondary p-7">
          <h3 className="text-lg font-semibold text-fg">See who&apos;s interested</h3>
          <p className="mt-1.5 text-sm text-fg-secondary">Insights show how many people viewed your project.</p>
          <div className="mt-6 flex h-24 items-end gap-2" aria-hidden="true">
            {BAR_HEIGHTS.map((height, index) => (
              <span
                key={index}
                className={`animate-rise flex-1 rounded-md ${index === BAR_HEIGHTS.length - 1 ? "bg-accent-blue" : "bg-accent-blue/25"}`}
                style={{ height: `${height}%`, animationDelay: `${index * 80}ms` }}
              />
            ))}
          </div>
        </Reveal>

        <Reveal className="rounded-3xl bg-dark-secondary p-7 md:col-span-2">
          <h3 className="text-lg font-semibold text-fg">Boost when it matters</h3>
          <p className="mt-1.5 max-w-md text-sm text-fg-secondary">
            Put your project at the top of Explore for {PRICING.boostDays} days with a Sponsored label. {formatPrice(PRICING.boost)}, one time.
          </p>
          <div className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-dark-subtle bg-dark-primary px-4 py-3.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-fg">Weekend recipe app</p>
              <p className="text-xs text-dark-muted">2 roles open · Posted today</p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-accent-blue/12 px-3 py-1 text-xs font-semibold text-accent-blue">
              Sponsored
              <svg className="h-3 w-3" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" />
              </svg>
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- pricing */

function PricingStrip() {
  const t = useT();
  return (
    <section className="mx-auto max-w-6xl px-4 pb-20">
      <Reveal className="flex flex-col gap-5 rounded-3xl border border-dark-subtle p-7 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-fg">{t("lpFree")}</h2>
          <p className="mt-1 text-sm text-fg-secondary">
            {fill(t("lpPro"), { price: formatPrice(PRICING.proMonthly) })} {fill(t("lpBoost"), { price: formatPrice(PRICING.boost) })}{" "}
            <span className="text-xs text-dark-muted">{t("lpPriceNote")}</span>
          </p>
        </div>
        <div className="flex gap-3">
          <Link href="/profile/subscription" className="btn-secondary !px-5 !py-2.5 text-sm">
            {t("lpSeePricing")}
          </Link>
          <SignInButton mode="modal">
            <button type="button" className="btn-primary !px-5 !py-2.5 text-sm">
              {t("lpStart")}
            </button>
          </SignInButton>
        </div>
      </Reveal>
    </section>
  );
}

/* ------------------------------------------------------------- final CTA */

function FinalCta() {
  return (
    <section className="bg-accent-blue px-4 py-24 text-center text-accent-fg">
      <Reveal>
        <h2 className="text-5xl font-bold tracking-tight sm:text-7xl">No idea is impossible.</h2>
        <p className="mt-4 text-base text-white/80">Post yours today. It&apos;s free.</p>
        <div className="mt-8">
          <SignInButton mode="modal" forceRedirectUrl="/?create=true">
            <button
              type="button"
              className="inline-flex items-center justify-center rounded-full bg-white px-7 py-3 text-[15px] font-semibold text-black transition hover:-translate-y-0.5"
            >
              Post your idea
            </button>
          </SignInButton>
        </div>
      </Reveal>
    </section>
  );
}

export default function Landing() {
  return (
    <main className="overflow-x-hidden bg-dark-primary text-fg">
      <DriftHero
        actions={
          <>
            <PostIdeaButton className={HERO_PRIMARY}>Post a project</PostIdeaButton>
            <Link href="/projects" className={HERO_SECONDARY}>
              Browse projects
            </Link>
          </>
        }
      />
      <Audience />
      <HowItWorks />
      <Bento />
      <PricingStrip />
      <FinalCta />
    </main>
  );
}
