"use client";

import { useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import Applicants, { type Applicant } from "~/app/_components/Applicants";
import { useInbox } from "~/app/_components/InboxContext";
import { CoverSkeletons, openSpots, ProjectCover, type CoverProject } from "~/app/_components/ProjectCover";
import SignInRequired from "~/app/_components/SignInRequired";
import Stripes from "~/app/_components/Stripes";
import { needsText } from "~/lib/cover";
import type { Lane, LaneColor } from "~/lib/stripes";

type Project = CoverProject & { isPublic: boolean; isDraft?: boolean; boostedUntil?: string | null };

const TEAM_COLORS: LaneColor[] = ["B", "C", "Y", "S", "N"];
const teamLanes = (project: Project): Lane[] =>
  Array.from({ length: project.teamSize + openSpots(project.roles) }, (_, index) => ({ color: TEAM_COLORS[index % TEAM_COLORS.length]!, open: index >= project.teamSize }));

function statusText(project: Project) {
  const empty = openSpots(project.roles);
  if (project.isDraft) return "A draft. Only you can see it.";
  if (empty === 0) return project.teamSize === 1 ? "You started it. No open spots right now." : `All ${project.teamSize} of you, side by side.`;
  const start = project.teamSize === 1 ? "You started it." : `${project.teamSize} of you so far.`;
  return `${start} ${empty} ${empty === 1 ? "stripe is" : "stripes are"} still empty.`;
}

async function getList(url: string, signal?: AbortSignal) {
  const res = await fetch(url, { signal });
  const data = (await res.json().catch(() => null)) as unknown;
  if (!res.ok || !Array.isArray(data)) throw new Error("Your projects couldn't be loaded. Please try again.");
  return data as Project[];
}

export default function MyProjectsPage() {
  const { isLoaded, isSignedIn } = useAuth();
  const { applications } = useInbox();
  const [owned, setOwned] = useState<Project[] | null>(null);
  const [involved, setInvolved] = useState<Project[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [applicants, setApplicants] = useState<{ projectId: number; list: Applicant[] } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (signal?: AbortSignal) => {
    try {
      const [mine, others] = await Promise.all([getList("/api/projects?mode=own&limit=100", signal), getList("/api/projects?mode=involved&limit=100", signal)]);
      setOwned(mine);
      setInvolved(others);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      setError(err instanceof Error ? err.message : String(err));
    }
  }, []);

  useEffect(() => {
    if (!isSignedIn) return;
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [isSignedIn, load]);

  const selected = owned?.find((project) => project.id === selectedId) ?? owned?.[0] ?? null;
  const currentId = selected?.id;

  useEffect(() => {
    if (!currentId) return;
    const controller = new AbortController();
    fetch(`/api/projects/${currentId}`, { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<{ applications?: Applicant[] }>) : null))
      .then((data) => setApplicants({ projectId: currentId, list: data?.applications ?? [] }))
      .catch(() => undefined);
    return () => controller.abort();
  }, [currentId]);

  if (isLoaded && !isSignedIn) return <SignInRequired title="Sign in to see your projects" message="Projects you start or join show up here." />;

  const pendingFor = (projectId: number) => applications.filter((application) => application.projectId === projectId && application.status === "pending");
  const acceptedFor = (projectId: number) => applications.find((application) => application.projectId === projectId && application.status === "accepted");
  const waiting = involved.filter((project) => pendingFor(project.id).length > 0 && !acceptedFor(project.id));
  const joined = involved.filter((project) => !waiting.includes(project));

  return (
    <main>
      {error ? <div className="wrap pt-11"><p role="alert" className="alert">{error}</p></div> : null}

      {owned === null && !error ? (
        <div className="wrap pb-28 pt-11" aria-busy="true">
          <div className="h-20 w-1/2 animate-pulse rounded-lg bg-dark-tertiary" />
          <div className="mt-8 h-[360px] animate-pulse rounded-lg bg-dark-tertiary" />
        </div>
      ) : null}

      {owned?.length === 0 ? (
        <>
          <div className="wrap pt-11">
            <h1 className="h1 max-w-[900px]">You haven&apos;t started anything yet.</h1>
            <p className="lead-lg mb-7 mt-5 max-w-[560px]">Post an idea and this becomes your line. Everyone who joins runs next to it.</p>
            <Link href="/new" className="btn btn-blue btn-lg">New project</Link>
          </div>
          <div className="mt-4"><Stripes route="wide" lanes="-B" background="White" height="clamp(230px, 28vw, 440px)" label="One empty stripe" /></div>
        </>
      ) : null}

      {selected ? (
        <>
          <div className="wrap pt-11">
            {owned!.length > 1 ? (
              <div role="group" aria-label="Your projects" className="chips mb-8">
                {owned!.map((project) => (
                  <button key={project.id} type="button" aria-pressed={project.id === selected.id} onClick={() => setSelectedId(project.id)} className="chip">{project.name}</button>
                ))}
              </div>
            ) : null}
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
              <h1 className="h1 min-w-0"><Link href={`/projects/${selected.id}`} className="hover:text-accent-blue">{selected.name}</Link></h1>
              <div className="flex flex-wrap items-center gap-3">
                {selected.isDraft ? (
                  <Link href={`/projects/${selected.id}`} className="btn btn-blue">Open draft</Link>
                ) : (
                  <>
                    <Link href={`/chats?chat=${selected.id}`} className="btn btn-blue">Open chat</Link>
                    <Link href={`/projects/${selected.id}/insights`} className="btn btn-soft">Views and Boost</Link>
                  </>
                )}
                <Link href={`/projects/${selected.id}/edit`} className="btn btn-soft">Edit project</Link>
              </div>
            </div>
            <p aria-live="polite" className="mt-3.5 text-[22px] leading-[1.4] text-fg-secondary">
              {statusText(selected)}
              {!selected.isDraft && !selected.isPublic ? " It's private, so it isn't in Explore." : ""}
              {selected.featured ? " It's sponsored right now." : ""}
            </p>
          </div>
          <div className="mt-4 pb-16">
            <Stripes key={selected.id} route="wide" lanes={teamLanes(selected)} background="White" height="clamp(230px, 28vw, 440px)" label={`The ${selected.name} team as stripes`} />
          </div>
          {applicants?.projectId === selected.id ? <Applicants key={selected.id} projectId={selected.id} applicants={applicants.list} onChanged={() => void load()} /> : null}
        </>
      ) : null}

      {owned !== null || involved.length > 0 ? (
        <div className="wrap grid gap-x-6 gap-y-14 pb-28 pt-16 md:grid-cols-2">
          <section className="min-w-0">
            <h2 className="h2-sm mb-6">You joined</h2>
            {joined.length === 0 ? (
              <p className="lead">Nothing yet. <Link href="/explore" className="link-inline">Find an empty stripe</Link> and apply.</p>
            ) : (
              <div className="grid gap-12">
                {joined.map((project) => {
                  const role = acceptedFor(project.id)?.roleTitle;
                  return (
                    <ProjectCover key={project.id} project={project} height="300px" needs={`${role ? `You do ${role}. ` : ""}${needsText(project.roles)}.`}>
                      <Link href={`/chats?chat=${project.id}`} className="btn btn-soft mt-3.5">Open chat</Link>
                    </ProjectCover>
                  );
                })}
              </div>
            )}
          </section>
          <section className="min-w-0">
            <h2 className="h2-sm mb-6">You applied</h2>
            {owned === null ? <CoverSkeletons count={1} height={300} /> : waiting.length === 0 ? (
              <p className="lead">No open applications. You can apply to up to 3 projects at a time.</p>
            ) : (
              <div className="grid gap-12">
                {waiting.map((project) => (
                  <ProjectCover key={project.id} project={project} height="300px" needs={`For ${pendingFor(project.id).map((application) => application.roleTitle ?? "a role").join(" and ")}. Waiting for an answer.`} />
                ))}
              </div>
            )}
          </section>
        </div>
      ) : null}
    </main>
  );
}
