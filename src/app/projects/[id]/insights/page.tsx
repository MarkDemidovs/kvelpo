"use client";

import { useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { BoostForm } from "~/app/_components/BoostModal";
import SignInRequired from "~/app/_components/SignInRequired";

interface Insights {
  canSeeViewers: boolean;
  totalViews: number;
  days: { date: string; views: number }[];
  previousWeekViews: number;
  viewers: { userId: string | null; name: string; viewedOn: string }[] | null;
}

interface Project {
  id: number;
  name: string;
  isPublic: boolean;
  isDraft?: boolean;
  featured?: boolean;
  boostedUntil?: string | null;
  applications?: { status: string }[];
}

const weekday = (isoDate: string) => new Date(`${isoDate}T12:00:00`).toLocaleDateString("en-GB", { weekday: "short" });
const COLORS = ["var(--coral)", "var(--sky)", "var(--yellow)", "var(--blue)"];

function viewedOn(isoDate: string) {
  const days = Math.round((new Date().setHours(12, 0, 0, 0) - new Date(`${isoDate}T12:00:00`).getTime()) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  return new Date(`${isoDate}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/** For the owner: how many people looked, who they were (Pro), and Boost. */
export default function InsightsPage() {
  const { id } = useParams<{ id: string }>();
  const { isLoaded, isSignedIn } = useAuth();
  const [project, setProject] = useState<Project | null>(null);
  const [insights, setInsights] = useState<Insights | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!isSignedIn) return;
    const controller = new AbortController();
    const get = async <T,>(url: string) => {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error(String(res.status));
      return (await res.json()) as T;
    };
    Promise.all([get<Insights>(`/api/projects/${id}/insights`), get<Project>(`/api/projects/${id}`)])
      .then(([data, details]) => {
        setInsights(data);
        setProject(details);
      })
      .catch((error: unknown) => {
        if (!(error instanceof Error && error.name === "AbortError")) setFailed(true);
      });
    return () => controller.abort();
  }, [id, isSignedIn]);

  if (isLoaded && !isSignedIn) return <SignInRequired title="Sign in to see your views" message="Only the person who started a project can see who looked at it." />;
  if (failed) {
    return (
      <main className="wrap pb-28 pt-11">
        <h1 className="h1 max-w-[900px]">We couldn&apos;t load the views.</h1>
        <p className="lead-lg mb-7 mt-5">Only the person who started the project can see them. If that&apos;s you, please try again.</p>
        <Link href="/projects" className="btn btn-blue">My projects</Link>
      </main>
    );
  }
  if (!project || !insights) return <main className="wrap pb-28 pt-11" aria-busy="true"><div className="h-[480px] animate-pulse rounded-xl bg-dark-tertiary" /></main>;

  const week = insights.days.reduce((sum, day) => sum + day.views, 0);
  const max = Math.max(1, ...insights.days.map((day) => day.views));
  const busiest = insights.days.findIndex((day) => day.views === max);
  const applied = project.applications?.length ?? 0;
  const daysLeft = project.featured && project.boostedUntil ? Math.max(1, Math.ceil((new Date(project.boostedUntil).getTime() - Date.now()) / 86_400_000)) : null;

  return (
    <main className="wrap pb-[88px] pt-6">
      <Link href="/projects" className="link">Back to {project.name}</Link>
      <h1 className="h1 mt-1.5">{week === 0 ? "Nobody looked this week yet." : `${week} ${week === 1 ? "person" : "people"} looked this week.`}</h1>
      <p className="lead mb-9 mt-3.5">
        {insights.previousWeekViews} the week before, {insights.totalViews} in total. {applied === 0 ? "Nobody has applied yet." : `${applied} ${applied === 1 ? "person has" : "people have"} applied.`}
      </p>
      <div role="img" aria-label={`Views per day: ${insights.days.map((day) => `${weekday(day.date)} ${day.views}`).join(", ")}`} className="grid gap-1.5">
        {insights.days.map((day, index) => (
          <div key={day.date} className="flex items-center gap-4">
            <span className="w-11 shrink-0 text-fg-secondary">{weekday(day.date)}</span>
            <span className="block h-[34px] min-w-[3px]" style={{ width: `calc((100% - 110px) * ${day.views / max})`, background: index === busiest && day.views > 0 ? "var(--coral)" : "var(--lane-blue)" }} />
            <strong className="tabular-nums">{day.views}</strong>
          </div>
        ))}
      </div>

      <div className="mt-[72px] flex flex-wrap items-start gap-[clamp(32px,5vw,80px)]">
        <div className="min-w-0 flex-[1_1_380px] max-md:basis-full">
          <h2 className="h2-sm">Who it was</h2>
          {insights.canSeeViewers && insights.viewers ? (
            insights.viewers.length === 0 ? (
              <p className="lead mt-3.5">Names show up here when people open your project.</p>
            ) : (
              <ul className="mt-3">
                {insights.viewers.map((viewer, index) => (
                  <li key={index} className="flex items-center gap-[18px] border-b border-dark-subtle py-4">
                    <span aria-hidden="true" className="h-[18px] w-12 shrink-0" style={viewer.userId ? { background: COLORS[index % COLORS.length] } : { border: "2px solid var(--text)" }} />
                    {viewer.userId ? <Link href={`/profile/${encodeURIComponent(viewer.userId)}`} className="min-w-0 flex-1 text-[19px] font-bold hover:underline">{viewer.name}</Link> : <span className="min-w-0 flex-1 text-[19px]">{viewer.name}</span>}
                    <span className="small">{viewedOn(viewer.viewedOn)}</span>
                  </li>
                ))}
              </ul>
            )
          ) : (
            <>
              <p className="lead mb-6 mt-3.5 max-w-[460px]">With Pro you also see the names of people who looked, unless they browse privately.</p>
              <Link href="/profile/subscription" className="btn btn-soft">See Pro</Link>
            </>
          )}
        </div>
        <section id="boost" className="panel min-w-0 flex-[1_1_440px] max-md:basis-full">
          {project.isPublic && !project.isDraft ? (
            <>
              {daysLeft !== null ? <p className="mb-5 font-[650]">Your Boost runs for {daysLeft} more {daysLeft === 1 ? "day" : "days"}. A new one adds to that.</p> : null}
              <BoostForm project={project} />
            </>
          ) : (
            <>
              <h2 className="h2-sm">Boost</h2>
              <p className="lead mt-3.5">Post your project in Explore first. Then you can boost it to the top.</p>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
