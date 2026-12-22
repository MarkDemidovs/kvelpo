"use client";

import { useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { PROJECT_CATEGORIES, type ProjectCategory } from "~/lib/categories";
import { coverOf } from "~/lib/cover";
import { isPro } from "~/lib/membership";
import { SKILL_GROUPS } from "~/lib/skills";
import { useLang } from "./LangProvider";
import { CoverSkeletons, ProjectCover, type CoverProject } from "./ProjectCover";

type Project = CoverProject & { isPublic: boolean };

const PAGE_SIZE = 12;
// Listed on the cookie page: remembers that someone closed the tips.
const HIDE_GUIDE_KEY = "kvelpo-hide-how-it-works";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "roles", label: "Most open spots" },
] as const;
type Sort = (typeof SORT_OPTIONS)[number]["value"];

const TIPS = [
  ["Post your idea", "Give it a name and say which people you need."],
  ["Choose your team", "Read short messages from people who apply, and decide who joins."],
  ["Build together", "A team chat is ready as soon as someone joins."],
] as const;

/** Every open project, one cover each. Anyone can browse; skill and role filters are part of Pro. */
export default function Explore() {
  const lang = useLang();
  const { isSignedIn } = useAuth();
  const searchParams = useSearchParams();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [tipsHidden, setTipsHidden] = useState(true);
  const [searchInput, setSearchInput] = useState(searchParams.get("q") ?? "");
  const [search, setSearch] = useState(searchParams.get("q")?.trim() ?? "");
  const [category, setCategory] = useState<"All" | ProjectCategory>("All");
  const [sort, setSort] = useState<Sort>("newest");
  const [viewerIsPro, setViewerIsPro] = useState(false);
  const [skill, setSkill] = useState("");
  const [roleInput, setRoleInput] = useState("");
  const [role, setRole] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  // Only the newest request may change the list.
  const requestRef = useRef(0);

  useEffect(() => {
    try {
      setTipsHidden(window.localStorage.getItem(HIDE_GUIDE_KEY) === "1");
    } catch {
      setTipsHidden(false);
    }
  }, []);

  const hideTips = () => {
    setTipsHidden(true);
    try {
      window.localStorage.setItem(HIDE_GUIDE_KEY, "1");
    } catch {
      // Not remembered, but hidden for this visit.
    }
  };

  useEffect(() => {
    if (!isSignedIn) {
      setViewerIsPro(false);
      return;
    }
    const controller = new AbortController();
    fetch("/api/profile", { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<{ membership?: string | null }>) : null))
      .then((data) => setViewerIsPro(isPro(data?.membership ?? null)))
      .catch(() => undefined);
    return () => controller.abort();
  }, [isSignedIn]);

  // Wait until typing pauses, so every letter doesn't ask the server.
  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => clearTimeout(timer);
  }, [searchInput]);
  useEffect(() => {
    const timer = setTimeout(() => setRole(roleInput.trim()), 300);
    return () => clearTimeout(timer);
  }, [roleInput]);

  const load = useCallback(
    async (pageNumber: number) => {
      const request = ++requestRef.current;
      const more = pageNumber > 1;
      (more ? setLoadingMore : setLoading)(true);
      setError(null);
      try {
        const query = new URLSearchParams({ mode: "public", page: String(pageNumber), limit: String(PAGE_SIZE), sort });
        if (search) query.set("q", search);
        if (category !== "All") query.set("category", category);
        if (viewerIsPro && skill) query.set("skill", skill);
        if (viewerIsPro && role) query.set("role", role);
        const res = await fetch(`/api/projects?${query.toString()}`);
        const data = (await res.json().catch(() => null)) as unknown;
        if (request !== requestRef.current) return;
        if (!res.ok || !Array.isArray(data)) throw new Error("Projects couldn't be loaded. Please try again.");
        const found = data as Project[];
        setProjects((current) => {
          if (!more) return found;
          const seen = new Set(current.map((project) => project.id));
          return [...current, ...found.filter((project) => !seen.has(project.id))];
        });
        setHasMore(found.length === PAGE_SIZE);
        setPage(pageNumber);
      } catch (err) {
        if (request !== requestRef.current) return;
        console.error("Failed to load projects:", err);
        if (!more) setProjects([]);
        setHasMore(false);
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        if (request === requestRef.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [search, category, sort, viewerIsPro, skill, role],
  );

  useEffect(() => {
    void load(1);
  }, [load]);

  useEffect(() => {
    const end = endRef.current;
    if (!end || !hasMore || loading || loadingMore) return;
    const observer = new IntersectionObserver((entries) => entries[0]?.isIntersecting && void load(page + 1), { rootMargin: "300px" });
    observer.observe(end);
    return () => observer.disconnect();
  }, [hasMore, loading, loadingMore, page, load]);

  const filtering = Boolean(search || skill || role) || category !== "All";
  // The stripes that fit what someone searches for are drawn filled.
  const wanted = [skill, role].filter(Boolean).map((value) => value.toLowerCase());
  const highlight = wanted.length > 0 ? (title: string) => wanted.some((value) => title.toLowerCase().includes(value)) : undefined;

  return (
    <main className="wrap pb-28 pt-11">
      <h1 className="h1">Find an empty stripe.</h1>
      <div className="mt-[22px] flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <p className="lead max-w-[560px]">Each stripe is a person. The empty ones are open spots, and one of them could be yours.</p>
        <input
          type="search"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder="Search projects"
          aria-label="Search projects"
          className="field max-w-full md:!w-[280px]"
        />
      </div>

      <div className="mt-[26px] flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <div role="group" aria-label="Category" className="chips">
          {(["All", ...PROJECT_CATEGORIES] as const).map((option) => (
            <button key={option} type="button" aria-pressed={category === option} onClick={() => setCategory(option)} className="chip">
              {option}
            </button>
          ))}
        </div>
        <select value={sort} onChange={(event) => setSort(event.target.value as Sort)} aria-label="Sort by" className="field !h-[46px] !w-auto">
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </div>

      {viewerIsPro ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <select value={skill} onChange={(event) => setSkill(event.target.value)} aria-label="Filter by skill" className="field !h-[46px] !w-auto max-w-full">
            <option value="">Any skill</option>
            {SKILL_GROUPS.map((group) => (
              <optgroup key={group.category} label={group.category}>
                {group.skills.map((item) => (
                  <option key={item.name} value={item.name}>{item.name}</option>
                ))}
              </optgroup>
            ))}
          </select>
          <input type="search" value={roleInput} onChange={(event) => setRoleInput(event.target.value)} placeholder="Role, for example Designer" aria-label="Filter by role" className="field !h-[46px] !w-[260px] max-w-full" />
          {skill || roleInput ? (
            <button type="button" onClick={() => { setSkill(""); setRoleInput(""); setRole(""); }} className="link ml-2">Clear</button>
          ) : null}
        </div>
      ) : isSignedIn ? (
        <p className="small mt-3">
          With <Link href="/profile/subscription" className="link-inline">Pro</Link> you can also filter by skill and role.
        </p>
      ) : null}

      {isSignedIn && !tipsHidden ? (
        <section className="panel mt-9">
          <div className="flex flex-wrap items-center justify-between gap-x-6">
            <h2 className="h4">New here? This is how it works.</h2>
            <button type="button" onClick={hideTips} className="link">Hide</button>
          </div>
          <ol className="mt-3 grid gap-x-7 gap-y-5 md:grid-cols-3">
            {TIPS.map(([title, body]) => (
              <li key={title}>
                <strong className="block">{title}</strong>
                <span className="text-fg-secondary">{body}</span>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {error ? <p role="alert" className="alert mt-9">{error}</p> : null}

      {!loading && !error && projects.length === 0 ? (
        <div className="pb-14 pt-10">
          <h2 className="h2">{filtering ? "Nobody needs that yet." : "No open projects yet."}</h2>
          <p className="lead mb-[22px] mt-3.5">{filtering ? "Try another search, or start the project yourself." : "Post the first one, and people will find it here."}</p>
          <Link href="/new" className="btn btn-blue">New project</Link>
        </div>
      ) : (
        <div className="mt-11 grid gap-x-6 gap-y-[52px] md:grid-cols-3" aria-busy={loading}>
          {loading ? <CoverSkeletons /> : projects.map((project, index) => (
            // The first cover may take two columns when its shape fits that.
            <ProjectCover key={project.id} project={project} highlight={highlight} wide={index === 0 && projects.length > 1 && coverOf(project).shape === "s"} needs={project.isPublic ? undefined : "Private, only you can see it"} />
          ))}
        </div>
      )}
      <div ref={endRef} aria-hidden="true" />
      {loadingMore ? <p role="status" className="lead mt-10">Loading more projects...</p> : null}

      <p className="small mt-11 max-w-[76ch]">
        Newest first, unless you choose another order. Sponsored projects are paid and come first. Projects by Pro members follow for their first 30 days.{" "}
        <Link href={`${lang === "lv" ? "/lv" : ""}/terms#explore-ordering`} className="link-inline">How Explore is ordered</Link>
      </p>
    </main>
  );
}
