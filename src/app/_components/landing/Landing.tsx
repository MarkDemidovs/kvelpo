"use client";

import { SignInButton } from "@clerk/nextjs";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import AcceptRow from "../AcceptRow";
import LaneHero, { type HeroLane } from "../LaneHero";
import { useT } from "../LangProvider";
import Magnetic from "../Magnetic";
import StripeButton from "../StripeButton";
import Stripes, { DRAW_MS } from "../Stripes";
import { useSlide } from "../useSlide";
import { needsText, type StripeBackground } from "~/lib/cover";
import { formatPrice, PRICING } from "~/lib/pricing";
import { SKILL_GROUPS } from "~/lib/skills";
import type { LaneColor, RouteName } from "~/lib/stripes";

/** Opens the sign-in window, then goes straight to a new project. */
function PostButton({ className, children }: { className: string; children: string }) {
  return (
    <Magnetic>
      <SignInButton mode="modal" forceRedirectUrl="/new">
        <button type="button" className={className}>{children}</button>
      </SignInButton>
    </Magnetic>
  );
}

/* ---------------------------------------------------------------- hero */

const HERO: [string, LaneColor][] = [["You", "W"], ["UI Design", "C"], ["Marketing", "Y"], ["Sound", "S"], ["Photography", "W"]];

function Hero() {
  const [on, setOn] = useState([true, true, true, false, false]);
  const [drawing, setDrawing] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setDrawing(false), DRAW_MS);
    return () => clearTimeout(timer);
  }, []);
  const lanes = HERO.map(([name, color], index): HeroLane => ({
    color,
    open: !on[index],
    text: on[index] ? name : `+ ${name}`,
    ...(index > 0 ? { pressed: on[index], onClick: () => setOn((current) => current.map((value, i) => (i === index ? !value : value))) } : {}),
  }));

  return (
    <section data-nav="white" className="on-blue relative overflow-hidden">
      <div className="wrap relative z-10 min-h-[480px] !pt-[38px] md:min-h-[480px]">
        <h1 className="h-hero max-w-[780px]">Find people to&nbsp;build with.</h1>
        <p className="mt-[22px] max-w-[580px] text-[21px] leading-[1.45]">Share your project idea and choose who joins your team, or apply to help with someone else&apos;s. It&apos;s free to start.</p>
        <div className="mt-7 flex flex-wrap items-center gap-x-3.5 gap-y-3">
          <PostButton className="btn btn-white">Post a project</PostButton>
          <Link href="/explore" className="btn btn-glass">Browse projects</Link>
        </div>
      </div>
      <div className="h-[340px] max-md:hidden" />
      <LaneHero route="hero" lanes={lanes} background="Blue" label="You and your team as stripes" play={drawing} />
    </section>
  );
}

/* --------------------------------------------------------------- steps */

const STEPS = [
  ["Post your idea", "Give it a name and describe it in a few sentences.", "B"],
  ["Say who you need", "Add roles, with how many people and what for.", "B,-C,-Y,-S"],
  ["Choose who joins", "Read short messages. Accept, decline or invite.", "B,C,-Y,-S"],
  ["Build together", "A team chat is ready as soon as someone joins.", "B,C,Y,S"],
] as const;

function Steps() {
  const [step, setStep] = useState(1);
  const ref = useSlide<HTMLDivElement>({ line: "top" });
  return (
    <section className="pb-[104px] pt-28">
      <div className="wrap"><h2 className="h2 max-w-[760px]">It starts with one line. Yours.</h2></div>
      <div className="mt-[26px]">
        <Stripes route="wide" lanes={STEPS[step]![2]} background="White" height="clamp(230px, 29vw, 460px)" label="The team growing step by step" />
      </div>
      <div className="wrap">
        <div ref={ref} role="group" aria-label="Steps" className="slide slide-plain step-line grid gap-x-7 md:grid-cols-4">
          {STEPS.map(([title, body], index) => (
            <button key={title} type="button" aria-pressed={step === index} data-on={step === index} onClick={() => setStep(index)} className={`border-t-4 pb-3.5 pt-5 text-left ${step === index ? "border-[var(--lane-blue)]" : "border-dark-subtle"}`}>
              <span className="block text-[24px] font-bold leading-[1.15] tracking-[-0.02em] [font-stretch:112%]">{title}</span>
              <span className="mt-2 block text-fg-secondary">{body}</span>
            </button>
          ))}
          <span aria-hidden="true" className="slide-marker slide-line !h-1 bg-[var(--lane-blue)]" />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ examples */

const EXAMPLES: { name: string; text: string; route: RouteName; background: StripeBackground; lanes: string; roles: string[] }[] = [
  { name: "Lantern", text: "A puzzle game for two. One sees light, the other sees shadow.", route: "wide", background: "Navy", lanes: "Y,W,-S,-C", roles: ["3D Modeling", "Audio Engineering"] },
  { name: "Night Market", text: "A ten-minute film about the people who run one.", route: "arch", background: "Coral", lanes: "N,W,-Y,-S,-N,-W,-Y,-S", roles: ["Video Editing", "Music", "Animation", "Marketing", "Community", "Pitch Decks"] },
  { name: "Borrowly", text: "Lend ladders, tools and tents to people on your own street.", route: "s", background: "Sky", lanes: "B,W,-N,-N,-N", roles: ["Mobile Apps", "Backend", "Marketing"] },
  { name: "Weekend recipe app", text: "Recipes you can follow with flour on your hands.", route: "diag", background: "Yellow", lanes: "N,C,-N,-N", roles: ["Photography", "Copywriting"] },
  { name: "Quiet Places", text: "A map of free, quiet places in the city.", route: "down", background: "Blue", lanes: "W,-Y,-W", roles: ["Community", "Data"] },
];

function Examples() {
  return (
    <section className="wrap pb-[120px]">
      <div className="mb-9 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <h2 className="h2 max-w-[820px]">Empty stripes are open spots.</h2>
        <Link href="/explore" className="link">Browse all projects</Link>
      </div>
      <div className="grid gap-x-6 gap-y-12 md:grid-cols-3">
        {EXAMPLES.map((example, index) => (
          <article key={example.name} className={`min-w-0 ${index === 0 ? "md:col-span-2" : ""}`}>
            <div className="cover">
              <Stripes route={example.route} lanes={example.lanes} background={example.background} height="340px" label={`Stripes for ${example.name}`} />
            </div>
            <h3 className="h3 mt-[18px]">{example.name}</h3>
            <p className="mt-1.5 max-w-[520px] text-fg-secondary">{example.text}</p>
            <p className="mt-2 font-[650]">{needsText(example.roles.map((title) => ({ title })))}</p>
          </article>
        ))}
      </div>
      <p className="small mt-10">These projects are examples.</p>
    </section>
  );
}

/* ------------------------------------------------------------ applying */

const APPLICANTS = [
  { name: "Lena Voss", role: "Photography", color: "var(--coral)", message: "I shoot food every weekend. Give me the first twenty recipes and a window with good light." },
  { name: "Tom Reed", role: "Copywriting", color: "var(--yellow)", message: "I test every recipe on my brother. If he can follow it, anyone can." },
  { name: "James Hill", role: "Community", color: "var(--sky)", message: "I run a cooking club with forty people who are very honest about soup." },
];

function Applying() {
  const [accepted, setAccepted] = useState<string[]>([]);
  return (
    <section className="band py-28">
      <div className="wrap">
        <h2 className="h2 max-w-[900px]">You choose who runs with you.</h2>
        <p className="lead mb-11 mt-[18px] max-w-[560px]">People apply with a short message. Accept who fits, decline the rest, or invite someone yourself. Try it with these made-up people.</p>
      </div>
      {APPLICANTS.map((person) => {
        const on = accepted.includes(person.name);
        return (
          <AcceptRow
            key={person.name}
            color={person.color}
            accepted={on}
            person={
              <>
                <strong className="block text-[clamp(24px,2.4vw,34px)] leading-[1.1] tracking-[-0.03em] [font-stretch:112%]">{person.name}</strong>
                {person.role}
              </>
            }
            done={
              <>
                <strong className="text-[22px]">On the team</strong>
                <button type="button" aria-label={`Undo, ${person.name}`} className="btn btn-navy" onClick={() => setAccepted((list) => list.filter((name) => name !== person.name))}>Undo</button>
              </>
            }
          >
            <p className="flex-[1_1_300px] text-[20px] leading-[1.4]">{person.message}</p>
            <StripeButton filled={on} color={person.color} hint className="btn-outline" aria-label={`Accept ${person.name}`} onClick={() => setAccepted((list) => [...list, person.name])}>Accept</StripeButton>
          </AcceptRow>
        );
      })}
    </section>
  );
}

/* ---------------------------------------------------------------- chat */

function Bubble({ name, text, background, className, white = false }: { name: string; text: string; background: string; className: string; white?: boolean }) {
  return (
    <div className={`px-[26px] py-[18px] ${white ? "text-white" : "text-navy"} ${className}`} style={{ background }}>
      <strong className="text-[16px]">{name}</strong>
      <p className="mt-0.5 text-[clamp(20px,1.9vw,26px)] font-medium leading-[1.3] tracking-[-0.01em] [overflow-wrap:anywhere]">{text}</p>
    </div>
  );
}

function Chat() {
  const [draft, setDraft] = useState("");
  const [said, setSaid] = useState<string[]>([]);
  const send = (event: FormEvent) => {
    event.preventDefault();
    if (!draft.trim()) return;
    setSaid((list) => [...list, draft.trim()]);
    setDraft("");
  };
  return (
    <section className="py-[120px]">
      <div className="wrap flex flex-wrap items-center gap-[clamp(32px,5vw,80px)]">
        <div className="min-w-0 flex-[1_1_360px]">
          <h2 className="h2">Talk in the same place.</h2>
          <p className="lead mt-[18px] max-w-[440px]">Every project gets its own team chat the moment someone joins. No separate Discord, no group chat full of strangers.</p>
        </div>
        <div className="grid min-w-0 flex-[1.4_1_480px] gap-2 max-md:basis-full">
          <Bubble name="Sara" text="Just pushed the new onboarding screens." background="var(--coral)" className="mr-[12%]" />
          <Bubble name="Tom" text="The search works too, give it a try." background="var(--yellow)" className="mr-[24%]" />
          <Bubble name="You" text="Looks great, testing now." background="var(--blue)" className="ml-[24%]" white />
          {said.map((text, index) => index < said.length - 4 ? null : <Bubble key={index} name="You" text={text} background="var(--blue)" className="bubble-in ml-[24%]" white />)}
          <form onSubmit={send} className="mt-2.5 flex gap-2">
            <input value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={200} aria-label="Try writing a message" placeholder="Message the team" className="field min-w-0 flex-1" />
            <button type="submit" className="btn btn-blue !min-h-[54px]">Send</button>
          </form>
          <p className="small">Just a try-out. Nothing you write here is sent.</p>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- skills */

const SKILL_COUNT = SKILL_GROUPS.reduce((sum, group) => sum + group.skills.length, 0);
// Twenty out of the full list (src/data/skills.json).
const SKILLS = ["UI Design", "Growth Marketing", "Audio Engineering", "Teaching", "Photography", "Robotics", "Copywriting", "Illustration", "Community Management", "Translation", "Music", "Visual Identity", "UX Research", "Video Editing", "Event Planning", "Storytelling", "Public Speaking", "Statistics", "Hardware Design", "Motion Design"];
const SKILL_COLORS = ["var(--coral)", "var(--yellow)", "var(--sky)", "var(--blue)", "var(--block-navy)"];
const SKILL_GROUP_OF = new Map(SKILL_GROUPS.flatMap((group) => group.skills.map((skill) => [skill.name, group.category] as const)));

function Skills() {
  const [open, setOpen] = useState(2);
  return (
    <section>
      <div className="wrap pb-9"><h2 className="h2 max-w-[900px]">{SKILL_COUNT} skills. Every one is a way in.</h2></div>
      <div role="group" aria-label="Some of the skills" className="flex max-md:flex-col md:h-[440px]">
        {SKILLS.map((name, index) => {
          const on = open === index;
          return (
            <button
              key={name}
              type="button"
              aria-pressed={on}
              onClick={() => setOpen(index)}
              className="skill-strip min-w-0 overflow-hidden text-left max-md:min-h-11 max-md:!flex-none"
              style={{ flex: `${on ? 6 : 1} 1 0`, background: SKILL_COLORS[index % 5], color: index % 5 > 2 ? "#FFFFFF" : "#0A1230" }}
            >
              {on ? (
                <span className="flex h-full min-w-[260px] flex-col justify-end px-7 py-6 max-md:px-[18px]">
                  <strong className="text-[clamp(30px,3.2vw,46px)] leading-none tracking-[-0.035em] [font-stretch:114%]">{name}</strong>
                  <span className="mt-2.5">{SKILL_GROUP_OF.get(name)}</span>
                </span>
              ) : (
                <span className="flex h-full items-center whitespace-nowrap px-[18px] py-2 text-[19px] font-[650] [font-stretch:106%] md:mx-auto md:rotate-180 md:py-6 md:[writing-mode:vertical-rl]">{name}</span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------- pricing */

const BAR_COLORS = ["var(--blue)", "var(--coral)", "var(--yellow)", "var(--sky)", "var(--block-navy)"];

function Plan({ name, price, per, bars, children }: { name: string; price: string; per?: string; bars: number; children: string }) {
  return (
    <div className="min-w-0 flex-[1_1_380px] max-md:basis-full">
      <div aria-hidden="true" className="flex flex-col justify-end gap-1 md:h-[266px]">
        {Array.from({ length: bars }, (_, index) => <span key={index} className="block h-[15px]" style={{ background: BAR_COLORS[index % 5] }} />)}
      </div>
      <h3 className="mt-6 text-[26px] font-bold tracking-[-0.02em] [font-stretch:112%]">{name}</h3>
      <p className="mt-1 text-[clamp(64px,7vw,100px)] font-bold leading-none tracking-[-0.05em] [font-stretch:114%]">
        {price}
        {per ? <span className="text-[20px] font-medium tracking-normal [font-stretch:100%]"> {per}</span> : null}
      </p>
      <p className="lead mt-3.5 max-w-[460px]">{children}</p>
    </div>
  );
}

function Pricing() {
  const t = useT();
  return (
    <section className="wrap py-[120px]">
      <h2 className="h2 max-w-[820px]">Two projects are free. After that, no limit.</h2>
      <div className="mt-5 flex flex-wrap items-start gap-x-6 gap-y-12">
        <Plan name="Free" price={formatPrice(0)} bars={PRICING.freeProjects}>{`Up to ${PRICING.freeProjects} active projects, for as long as you like. Apply to up to 3 projects at a time.`}</Plan>
        <Plan name="Pro" price={formatPrice(PRICING.proMonthly)} per="a month" bars={14}>{`As many projects as you want, and you see who viewed them. ${formatPrice(PRICING.proYearly)} if you pay for a year.`}</Plan>
      </div>
      <p className="lead mt-11 border-t border-dark-subtle pt-6">
        One project needs a push? A Boost puts it at the top of Explore with a Sponsored label. {PRICING.boostDays} days cost {formatPrice(PRICING.boost)} and {PRICING.boostLongDays} days cost {formatPrice(PRICING.boostLong)}. {t("lpPriceNote")}{" "}
        <Link href="/profile/subscription" className="link-inline">Compare Free and Pro</Link>
      </p>
    </section>
  );
}

/* ----------------------------------------------------------------- faq */

const FAQ = [
  ["Does it cost anything to post a project?", `No. Posting and applying are free, for up to ${PRICING.freeProjects} active projects.`],
  ["What happens after I apply?", "The project owner accepts or declines. You see the answer in your inbox, and once you're in, you join the team chat."],
  ["Can I be part of more than one project?", "Yes. You can be active in up to 3 projects you applied to at a time, next to the ones you start yourself."],
  ["Do I need another app to talk to my team?", "No. The team chat is built in, and you can message other members directly."],
] as const;

function Faq() {
  return (
    <section className="bg-dark-secondary py-28">
      <div className="wrap flex flex-wrap items-start gap-[clamp(32px,5vw,80px)]">
        <h2 className="h2 flex-[1_1_300px]">Good to know</h2>
        <div className="min-w-0 flex-[2_1_560px] max-md:basis-full">
          {FAQ.map(([question, answer]) => (
            <details key={question} className="border-b border-dark-subtle">
              <summary className="flex min-h-20 items-center justify-between gap-6 text-[23px] font-[650] leading-[1.25] tracking-[-0.015em] [font-stretch:106%]">
                {question}
                <svg className="plus shrink-0 text-accent-blue" width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M11 2 V20 M2 11 H20" stroke="currentColor" strokeWidth="3" /></svg>
              </summary>
              <p className="lead max-w-[62ch] pb-[26px] pr-11">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Closing() {
  return (
    <section className="on-blue overflow-hidden">
      <div className="wrap pt-28 text-center">
        <h2 className="mx-auto max-w-[1000px] text-[clamp(44px,6.6vw,96px)] font-bold leading-[0.98] tracking-[-0.04em] [font-stretch:114%] [text-wrap:balance]">Ready to stop building alone?</h2>
        <PostButton className="btn btn-white btn-lg mt-[34px]">Create a project</PostButton>
      </div>
      <Stripes route="gate" lanes="W,C,Y,S,N" background="Blue" height="clamp(240px, 36vw, 560px)" maxWidth={36} label="A whole team side by side" />
    </section>
  );
}

export default function Landing() {
  return (
    <main>
      <Hero />
      <Steps />
      <Examples />
      <Applying />
      <Chat />
      <Skills />
      <Pricing />
      <Faq />
      <Closing />
    </main>
  );
}
