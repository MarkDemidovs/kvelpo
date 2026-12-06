"use client";

import { SignInButton } from "@clerk/nextjs";
import Link from "next/link";
import type { ReactNode } from "react";
import { formatPrice, PRICING } from "~/lib/pricing";
import Reveal from "../Reveal";
import DriftHero, { HERO_PRIMARY, HERO_SECONDARY } from "../DriftHero";
import { useT } from "../LangProvider";

/**
 * The public landing page: the drifting-skills hero, then the sections the
 * page had before the October rebuild.
 */

/** Opens the sign-in modal, then drops the visitor straight into "create a project". */
function CreateProjectButton({ className = "btn-primary", children = "Create a project" }: { className?: string; children?: ReactNode }) {
  return (
    <SignInButton mode="modal" forceRedirectUrl="/?create=true">
      <button type="button" className={className}>
        {children}
      </button>
    </SignInButton>
  );
}

const STEPS = [
  { n: "01", title: "Post your project", body: "Name it, describe it, and list the roles you need, with how many people and what for." },
  { n: "02", title: "Review applicants", body: "Anyone can apply with a short message. Accept who fits, decline the rest, or invite people yourself." },
  { n: "03", title: "Work in one place", body: "Everyone on the team gets a shared chat automatically, and you can message anyone directly." },
];

// Prices come from lib/pricing.ts so they always match what is charged.
const PLANS = [
  { name: "Free", price: formatPrice(0), note: `Up to ${PRICING.freeProjects} active projects` },
  { name: "Pro", price: `${formatPrice(PRICING.proMonthly)}/mo`, note: "Unlimited projects, see who viewed them" },
  { name: "Boost", price: formatPrice(PRICING.boost), note: `${PRICING.boostDays} days at the top of Explore` },
];

const FAQ = [
  {
    q: "Does it cost anything to post a project?",
    a: `No. Posting projects and applying to roles is free, for up to ${PRICING.freeProjects} active projects. Pro lifts that limit and shows who viewed your projects; a Boost puts one project at the top of Explore for ${PRICING.boostDays} days.`,
  },
  {
    q: "What happens after I apply?",
    a: "The project owner sees your message and accepts or declines. You'll see the answer in your inbox, and once you're in, you're added to the team chat.",
  },
  {
    q: "Can I be part of more than one project?",
    a: "Yes. You can have applications open on up to 3 projects at a time, and there's no limit on how many teams you're part of. Plan limits only apply to projects you own.",
  },
  {
    q: "Do I need another app to talk to my team?",
    a: "No. Every project has a team chat built in from day one, and you can send direct messages to other members too.",
  },
];

export default function Landing() {
  const t = useT();

  return (
    <main className="min-h-screen overflow-x-hidden bg-dark-primary text-fg">
      <DriftHero
        actions={
          <>
            <CreateProjectButton className={HERO_PRIMARY}>Post a project</CreateProjectButton>
            <Link href="/projects" className={HERO_SECONDARY}>
              Browse projects
            </Link>
          </>
        }
      />

      {/* HOW IT WORKS */}
      <section className="border-t border-dark-subtle">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <Reveal>
            <p className="label-eyebrow">How it works</p>
            <div className="mt-11 grid gap-14 sm:grid-cols-3">
              {STEPS.map((step) => (
                <div key={step.n}>
                  <span className="text-sm font-semibold text-accent-blue">{step.n}</span>
                  <h3 className="mt-3.5 text-xl font-semibold tracking-tight text-fg">{step.title}</h3>
                  <p className="mt-3.5 text-[15px] leading-relaxed text-fg-secondary">{step.body}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* BOTH SIDES */}
      <section className="border-t border-dark-subtle">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <Reveal>
            <div className="grid gap-16 sm:grid-cols-2">
              <div>
                <p className="label-eyebrow">If you&apos;re starting something</p>
                <h3 className="mt-4.5 text-[28px] font-bold leading-tight tracking-tight text-fg">Post it, and say what you need</h3>
                <p className="mt-4 text-[15px] leading-relaxed text-fg-secondary">
                  Describe what you&apos;re building and list the roles you&apos;re missing, like a designer or a backend developer, with however many
                  spots each one has open. Applicants come to you.
                </p>
                <div className="card-raised mt-7 flex items-center justify-between gap-4 p-5">
                  <div>
                    <p className="text-sm font-semibold text-fg">Product designer</p>
                    <p className="mt-0.5 text-xs text-dark-muted">1 spot open</p>
                  </div>
                  <span className="btn-secondary shrink-0 !px-4 !py-2 text-xs">Apply</span>
                </div>
              </div>
              <div>
                <p className="label-eyebrow">If you want in on one</p>
                <h3 className="mt-4.5 text-[28px] font-bold leading-tight tracking-tight text-fg">Apply, and hear back directly</h3>
                <p className="mt-4 text-[15px] leading-relaxed text-fg-secondary">
                  Browse open projects, apply to the roles that fit with a short message, and hear back from the person actually running it, not a
                  form that goes nowhere.
                </p>
                <div className="card-raised mt-7 flex items-center justify-between gap-4 p-5">
                  <div>
                    <p className="text-sm font-semibold text-fg">Your application</p>
                    <p className="mt-0.5 text-xs text-dark-muted">Weekend recipe app &middot; Designer</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-dark-tertiary px-4 py-2 text-xs font-semibold text-accent-blue">Pending</span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* CHAT */}
      <section className="border-t border-dark-subtle">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <Reveal className="grid gap-16 sm:grid-cols-[1.1fr_1fr] sm:items-center">
            <div>
              <p className="label-eyebrow">Once you&apos;re in</p>
              <h3 className="mt-4.5 text-3xl font-bold leading-tight tracking-tight text-fg">No extra tools to set up</h3>
              <p className="mt-4 max-w-md text-[15px] leading-relaxed text-fg-secondary">
                Every project gets its own team chat the moment someone joins. Members talk, share updates and coordinate right there, and
                you can name the chat, make admins and invite people with a link. No separate Discord, no group chat full of strangers.
              </p>
            </div>
            <div className="card-raised flex flex-col gap-3.5 p-6">
              <div className="flex flex-col items-start gap-1">
                <span className="text-xs text-dark-muted">Sara K.</span>
                <span className="rounded-2xl rounded-bl-md bg-dark-tertiary px-3.5 py-2 text-sm text-fg-secondary">
                  Just pushed the new onboarding screens
                </span>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="text-xs text-dark-muted">You</span>
                <span className="rounded-2xl rounded-br-md bg-accent-blue px-3.5 py-2 text-sm text-accent-fg">Looks great, testing now</span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* PRICING TEASER */}
      <section className="border-t border-dark-subtle">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <Reveal>
            <div className="flex items-baseline justify-between">
              <p className="label-eyebrow">Plans</p>
              <Link href="/profile/subscription" className="text-sm text-fg-secondary hover:text-fg">
                See full pricing &rarr;
              </Link>
            </div>
            <div className="mt-9 grid gap-5 sm:grid-cols-3">
              {PLANS.map((plan) => (
                <div key={plan.name} className="card-raised p-8">
                  <p className="text-[15px] font-semibold text-fg">{plan.name}</p>
                  <p className="mt-2.5 text-[32px] font-bold text-fg">{plan.price}</p>
                  <p className="mt-2 text-sm text-fg-secondary">{plan.note}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-dark-muted">{t("lpPriceNote")}</p>
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-dark-subtle">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <Reveal>
            <p className="label-eyebrow">A few things people ask</p>
            <div className="mt-9 grid gap-9 sm:grid-cols-2">
              {FAQ.map((item) => (
                <div key={item.q}>
                  <h4 className="text-base font-semibold text-fg">{item.q}</h4>
                  <p className="mt-2.5 text-sm leading-relaxed text-fg-secondary">{item.a}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative overflow-hidden border-t border-dark-subtle">
        <div
          className="pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[500px] -translate-x-1/2 rounded-full opacity-60 blur-2xl"
          style={{ background: "radial-gradient(circle, color-mix(in oklab, var(--accent) 15%, transparent), transparent 68%)" }}
        />
        <div className="relative mx-auto max-w-6xl px-4 py-24 text-center">
          <Reveal>
            <h2 className="text-4xl font-bold tracking-tight text-fg">Ready to stop building alone?</h2>
            <div className="mt-7">
              <CreateProjectButton />
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
