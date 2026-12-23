"use client";

import { useAuth, useClerk } from "@clerk/nextjs";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { AdminProjectBar } from "~/app/_components/AdminControls";
import Applicants, { personName, type Applicant } from "~/app/_components/Applicants";
import { useInbox } from "~/app/_components/InboxContext";
import LaneHero, { type HeroLane } from "~/app/_components/LaneHero";
import MessageButton from "~/app/_components/MessageButton";
import ProBadge from "~/app/_components/ProBadge";
import ReportButton from "~/app/_components/ReportButton";
import { backgroundCss, coverOf, coverTextCss, lanesFor, navTone } from "~/lib/cover";

interface Role {
  id: number;
  title: string;
  description: string | null;
  slotsNeeded: number;
}

interface Teammate {
  /** Null when this person isn't named to visitors. */
  name: string | null;
  userId: string | null;
  roleTitle: string | null;
  owner: boolean;
}

interface ProjectDetails {
  id: number;
  clerkUserId: string;
  userFullName: string | null;
  name: string;
  description: string | null;
  isPublic: boolean;
  isDraft?: boolean;
  tags: string[];
  category?: string | null;
  createdAt: string;
  coverShape?: string | null;
  coverBackground?: string | null;
  rolesNeeded: Role[];
  team: Teammate[];
  isOwner: boolean;
  featured?: boolean;
  ownerVerified?: boolean;
  boostedUntil?: string | null;
  applications?: Applicant[];
  /** Only present for admins. */
  viewerIsAdmin?: boolean;
  ownerBanned?: boolean;
}

const NUMBERS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
/** More than this in the big heading area moves to "What it is" only. */
const INTRO_LENGTH = 130;

const firstName = (name: string) => name.split(/\s+/)[0] ?? name;

function introOf(description: string | null) {
  const text = description?.trim() ?? "";
  if (text.length <= INTRO_LENGTH) return text;
  const sentence = /^[^\n]*?[.!?](?=\s)/.exec(text)?.[0];
  return sentence && sentence.length <= INTRO_LENGTH ? sentence : "";
}

export default function ProjectPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAuth();
  const { openSignIn } = useClerk();
  const { applications: mine, refresh } = useInbox();
  const [project, setProject] = useState<ProjectDetails | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** The open lane someone clicked: which role, and which of its lanes. */
  const [picked, setPicked] = useState<{ roleId: number; seat: number } | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [justSent, setJustSent] = useState(false);
  const bandRef = useRef<HTMLElement>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/projects/${id}`);
      if (!res.ok) throw new Error(String(res.status));
      setProject((await res.json()) as ProjectDetails);
    } catch {
      setLoadError(true);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  // Links from the inbox and from Stripe: ?tab=insights and ?tab=applications
  const isOwner = project?.isOwner ?? false;
  useEffect(() => {
    if (!isOwner) return;
    const tab = new URLSearchParams(window.location.search).get("tab");
    if (tab === "insights") router.replace(`/projects/${id}/insights`);
    if (tab === "applications") document.getElementById("applications")?.scrollIntoView();
  }, [isOwner, id, router]);

  if (loadError && !project) {
    return (
      <main className="wrap pb-28 pt-11">
        <h1 className="h1 max-w-[900px]">This project isn&apos;t here.</h1>
        <p className="lead-lg mb-7 mt-5 max-w-[560px]">It may be private or taken down, or the link has a typo.</p>
        <Link href="/explore" className="btn btn-blue">Explore projects</Link>
      </main>
    );
  }
  if (!project) {
    return (
      <main className="wrap pb-28 pt-11" aria-busy="true">
        <div className="h-24 w-2/3 animate-pulse rounded-lg bg-dark-tertiary" />
        <div className="mt-6 h-[480px] animate-pulse rounded-lg bg-dark-tertiary" />
      </main>
    );
  }

  const { background } = coverOf(project);
  const ownerName = personName(project.userFullName);
  const roles = project.rolesNeeded;
  const seats = roles.flatMap((role) => Array.from({ length: role.slotsNeeded }, (_, seat) => ({ role, seat })));
  const pickedRole = roles.find((role) => role.id === picked?.roleId) ?? null;
  const intro = introOf(project.description);
  const canApply = !project.isOwner && !project.isDraft;

  const applied = mine.filter((application) => application.projectId === project.id);
  const membership = applied.find((application) => application.status === "accepted");
  const waiting = applied.filter((application) => application.status === "pending");

  const pick = (roleId: number, seat = 0, scroll = false) => {
    if (isLoaded && !isSignedIn) {
      openSignIn({ forceRedirectUrl: window.location.href });
      return;
    }
    setError(null);
    setJustSent(false);
    setPicked((current) => (!scroll && current?.roleId === roleId && current.seat === seat ? null : { roleId, seat }));
    if (scroll) bandRef.current?.scrollIntoView({ block: "start" });
  };

  const team = project.team.length > 0 ? project.team : [{ name: ownerName, userId: project.clerkUserId, roleTitle: null, owner: true }];
  const isPicked = (index: number) => seats[index]?.role.id === picked?.roleId && seats[index]?.seat === picked?.seat;
  const lanes = lanesFor(background, team.length, seats.length, isPicked).map((lane, index): HeroLane => {
    const member = team[index];
    if (member) return { ...lane, text: member.owner ? ownerName : (member.name ?? member.roleTitle ?? "Team member") };
    const seatIndex = index - team.length;
    const { role, seat } = seats[seatIndex]!;
    if (!canApply) return { ...lane, text: role.title };
    return { ...lane, text: isPicked(seatIndex) ? `You, ${role.title}` : `+ ${role.title}`, pressed: isPicked(seatIndex), onClick: () => pick(role.id, seat) };
  });

  const send = async (event: FormEvent) => {
    event.preventDefault();
    if (!picked) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/projects/${id}/applications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectRoleNeededId: picked.roleId, message }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? "Your application couldn't be sent. Please try again.");
      }
      setJustSent(true);
      setPicked(null);
      setMessage("");
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const post = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/projects/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isDraft: false }) });
      if (!res.ok) throw new Error("The project couldn't be posted. Please try again.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const empty = seats.length;
  const emptyText = empty === 0 ? "The team is complete." : `${NUMBERS[empty] ?? empty} ${empty === 1 ? "stripe is" : "stripes are"} empty.`;
  const pendingCount = project.applications?.filter((application) => application.status === "pending").length ?? 0;

  return (
    <main>
      {project.viewerIsAdmin ? <div className="h-[var(--nav-h)]" /> : null}
      {project.viewerIsAdmin ? (
        <div className="wrap pb-6">
          <AdminProjectBar
            project={{ id: project.id, name: project.name, description: project.description, isPublic: project.isPublic, clerkUserId: project.clerkUserId, ownerLabel: ownerName, ownerBanned: Boolean(project.ownerBanned) }}
            onEdited={() => void load()}
          />
        </div>
      ) : null}

      <section
        data-nav={project.viewerIsAdmin ? undefined : navTone(background)}
        className="relative overflow-hidden"
        style={{ background: backgroundCss(background), color: coverTextCss(background) }}
      >
        <div className="wrap relative z-10 min-h-[300px] pb-6 !pt-[22px]">
          <h1 className="h-project max-w-[750px]" style={project.name.length > 24 ? { fontSize: "clamp(40px, 6vw, 84px)" } : undefined}>{project.name}</h1>
          {intro ? <p className="mt-[18px] max-w-[540px] text-[22px] leading-[1.4] [overflow-wrap:anywhere]">{intro}</p> : null}
          {project.isDraft || !project.isPublic || project.featured ? (
            <p className="mt-3 text-[18px] font-[650]">{[project.isDraft ? "Draft" : !project.isPublic ? "Private" : null, project.featured ? "Sponsored" : null].filter(Boolean).join(", ")}</p>
          ) : null}
        </div>
        <div className="h-[376px] max-md:hidden" />
        <LaneHero route="proj" lanes={lanes} background={background} label={`The ${project.name} team as stripes`} />
      </section>

      <section ref={bandRef} id="apply" aria-live="polite" className="band py-[34px]">
        <div className="wrap">
          {error ? <p role="alert" className="alert mb-5">{error}</p> : null}
          {project.isOwner ? (
            <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
              <p className="h3 leading-tight">
                {project.isDraft ? "Only you can see this draft." : pendingCount > 0 ? `${pendingCount} ${pendingCount === 1 ? "person is" : "people are"} waiting for an answer.` : emptyText}
              </p>
              <div className="flex flex-wrap gap-2">
                {project.isDraft ? <button type="button" className="btn btn-white" disabled={busy} onClick={() => void post()}>{busy ? "Posting..." : "Post project"}</button> : null}
                {!project.isDraft ? <Link href={`/chats?chat=${project.id}`} className="btn btn-white">Open chat</Link> : null}
                {!project.isDraft ? <Link href={`/projects/${project.id}/insights`} className="btn btn-glass">Views and Boost</Link> : null}
                <Link href={`/projects/${project.id}/edit`} className="btn btn-glass">Edit project</Link>
              </div>
            </div>
          ) : pickedRole ? (
            <form onSubmit={(event) => void send(event)} className="enter flex flex-wrap items-start gap-x-16 gap-y-6">
              <div className="flex-[1_1_280px]">
                <h2 className="text-[38px] font-bold leading-[1.05] tracking-[-0.035em] [font-stretch:114%] [overflow-wrap:anywhere]">{pickedRole.title}</h2>
                {pickedRole.description ? <p className="mt-2.5 text-[19px] text-[#E3E9FA]">{pickedRole.description}</p> : null}
              </div>
              <div className="min-w-0 flex-[2_1_460px] max-md:basis-full">
                <label htmlFor="why" className="field-label">Why you? A few lines is enough.</label>
                <textarea id="why" value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Say what you have made before, and why this one." className="field" />
                <div className="mt-3.5 flex flex-wrap items-center gap-x-3.5 gap-y-3">
                  <button type="submit" disabled={busy} className="btn btn-white">{busy ? "Sending..." : `Send to ${firstName(ownerName)}`}</button>
                  <button type="button" onClick={() => setPicked(null)} className="link !text-white">Cancel</button>
                </div>
              </div>
            </form>
          ) : (
            <div key={justSent ? "sent" : "team"} className={`flex flex-wrap items-center justify-between gap-x-8 gap-y-4 ${justSent ? "enter" : ""}`}>
              <p className="h3 leading-tight">
                {membership
                  ? `You're on the team${membership.roleTitle ? `. You do ${membership.roleTitle}` : ""}.`
                  : justSent
                    ? `Sent. ${firstName(ownerName)} will answer in your inbox.`
                    : waiting.length > 0
                      ? `You applied for ${waiting.map((application) => application.roleTitle).filter(Boolean).join(" and ") || "a role"}. The answer comes to your inbox.`
                      : empty > 0
                        ? `${emptyText} Click ${empty === 1 ? "it" : "one"} to apply.`
                        : emptyText}
              </p>
              <div className="flex flex-wrap gap-2">
                {membership ? <Link href={`/chats?chat=${project.id}`} className="btn btn-white">Open chat</Link> : null}
                {!membership && (justSent || waiting.length > 0) ? <Link href="/projects" className="btn btn-white">See your applications</Link> : null}
                <MessageButton userId={project.clerkUserId} name={firstName(ownerName)} className="btn btn-glass" />
              </div>
            </div>
          )}
        </div>
      </section>

      {project.isOwner && project.applications ? <Applicants projectId={project.id} applicants={project.applications} onChanged={() => void load()} /> : null}

      <div className="wrap flex flex-wrap items-start gap-[clamp(32px,5vw,80px)] pb-28 pt-[88px]">
        <div className="min-w-0 flex-[2_1_540px] max-md:basis-full">
          <h2 className="h2-sm">What it is</h2>
          <p className="mt-[18px] max-w-[60ch] whitespace-pre-line text-[22px] leading-[1.5] [overflow-wrap:anywhere]">{project.description?.trim() ? project.description : "There is no description yet."}</p>

          {roles.length > 0 ? (
            <>
              <h2 className="h2-sm mt-16">What each person will do</h2>
              <ul className="mt-[18px]">
                {roles.map((role) => (
                  <li key={role.id} className="row flex flex-wrap gap-x-7 gap-y-1 text-[20px] leading-[1.4]">
                    <strong className="flex-[0_0_200px] [overflow-wrap:anywhere]">{role.title}{role.slotsNeeded > 1 ? `, ${role.slotsNeeded} people` : ""}</strong>
                    <span className="flex-[1_1_240px] text-fg-secondary [overflow-wrap:anywhere]">{role.description ?? `Ask ${firstName(ownerName)} about this one.`}</span>
                    {canApply ? <button type="button" className="link" aria-label={`Apply for ${role.title}`} onClick={() => pick(role.id, 0, true)}>{picked?.roleId === role.id ? "Applying" : "Apply"}</button> : null}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>

        <aside className="min-w-0 flex-[1_1_260px]">
          <h2 className="h2-sm">Team</h2>
          <dl className="mt-3.5">
            {team.map((member, index) => {
              const name = member.owner ? ownerName : (member.name ?? "Team member");
              return (
                <div key={index} className="border-b border-dark-subtle py-3.5">
                  <dt className="font-[650]">
                    {member.userId ? <Link href={`/profile/${encodeURIComponent(member.userId)}`} className="hover:text-accent-blue hover:underline">{name}</Link> : name}
                    {member.owner && project.ownerVerified ? <span className="ml-2"><ProBadge /></span> : null}
                  </dt>
                  <dd className="mt-0.5 text-fg-secondary">{member.owner ? (member.roleTitle ? `${member.roleTitle}, started it` : "Started it") : (member.roleTitle ?? "On the team")}</dd>
                </div>
              );
            })}
          </dl>
          <p className="small mt-4">
            Posted {new Date(project.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
            {project.category ? ` in ${project.category}` : ""}
          </p>
          {project.tags.length > 0 ? <p className="small">Skills: {project.tags.join(", ")}</p> : null}
          {!project.isOwner ? <ReportButton targetType="project" targetId={project.id} targetLabel={project.name} /> : null}
        </aside>
      </div>
    </main>
  );
}
