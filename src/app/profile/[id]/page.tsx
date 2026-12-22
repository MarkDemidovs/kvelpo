import { auth } from "@clerk/nextjs/server";
import { db } from "~/server/db";
import { experiences, projects } from "~/server/db/schema";
import { experienceColumns } from "~/server/experience";
import { sortExperiences, type Experience } from "~/lib/experience";
import ExperienceTimeline from "~/app/_components/ExperienceTimeline";
import ReportButton from "~/app/_components/ReportButton";
import LaneHero, { type HeroLane } from "~/app/_components/LaneHero";
import MessageButton from "~/app/_components/MessageButton";
import ProBadge from "~/app/_components/ProBadge";
import { ProjectCover } from "~/app/_components/ProjectCover";
import { AdminUserBar } from "~/app/_components/AdminControls";
import { getAdminUserId } from "~/server/admin";
import { getCoverData } from "~/server/covers";
import { lanesFor } from "~/lib/cover";
import { isPro } from "~/lib/membership";
import { and, desc, eq } from "drizzle-orm";
import Link from "next/link";

type ProfilePageProps = {
  params: Promise<{
    id: string;
  }>;
};

type PublicProfile = {
  clerkUserId: string;
  fullName: string | null;
  bio: string | null;
  isPublic: boolean;
  membership: string;
  link1: string | null;
  link2: string | null;
  link3: string | null;
  skills: string[];
  bannedAt: Date | null;
  createdAt: Date | null;
};

function isHttpUrl(value: string | null): value is string {
  return !!value && /^https?:\/\//i.test(value);
}

export default async function ProfileDetailPage({ params }: ProfilePageProps) {
  const { userId } = await auth();
  const { id: profileId } = await params;

  const profile = (await db.query.profiles.findFirst({
    where: (p, { eq }) => eq(p.clerkUserId, profileId),
  })) as PublicProfile | null;

  const isOwner = userId === profileId;
  const viewerIsAdmin = userId ? Boolean(await getAdminUserId()) : false;
  const isBanned = Boolean(profile?.bannedAt);
  // Admins can open any profile (including private and banned ones) to moderate.
  const canView = profile && (viewerIsAdmin || (!isBanned && (profile.isPublic || isOwner)));

  const experienceItems: Experience[] = canView
    ? sortExperiences(await db.select(experienceColumns).from(experiences).where(eq(experiences.clerkUserId, profileId)))
    : [];
  if (!canView) {
    return (
      <main className="wrap pb-28 pt-11">
        <h1 className="h1 max-w-[900px]">{profile ? "You can't see this profile." : "This profile isn't here."}</h1>
        <p className="lead-lg mb-7 mt-5 max-w-[560px]">
          {!profile ? "It may have been deleted, or the link has a typo." : isBanned ? "This account has been suspended." : "This person keeps their profile private."}
        </p>
        <Link href="/explore" className="btn btn-blue">Explore projects</Link>
      </main>
    );
  }

  const started = await db
    .select({ id: projects.id, name: projects.name, description: projects.description, coverShape: projects.coverShape, coverBackground: projects.coverBackground })
    .from(projects)
    .where(and(eq(projects.clerkUserId, profileId), eq(projects.isPublic, true), eq(projects.isDraft, false)))
    .orderBy(desc(projects.createdAt))
    .limit(24);
  const covers = await getCoverData(started.map((project) => project.id));

  const displayName = profile.fullName?.trim() ? profile.fullName.trim() : "Kvelpo member";
  const firstName = displayName.split(/\s+/)[0]!;
  const skills = Array.isArray(profile.skills) ? profile.skills : [];
  const lanes = lanesFor("Coral", Math.max(1, skills.length), 0).map((lane, index): HeroLane => ({ ...lane, text: skills[index] ?? firstName }));
  const links = [profile.link1, profile.link2, profile.link3].filter(isHttpUrl);
  const showAdmin = viewerIsAdmin && !isOwner;
  const bio = profile.bio?.trim() ?? "";
  const longBio = bio.length > 170;

  return (
    <main>
      {showAdmin ? (
        <div className="wrap pb-6 !pt-[var(--nav-h)]">
          <AdminUserBar userId={profileId} userLabel={displayName} banned={isBanned} />
        </div>
      ) : null}
      <section data-nav={showAdmin ? undefined : "ink"} className="relative overflow-hidden bg-coral text-navy">
        <div className="wrap relative z-10 min-h-[330px] !pt-[22px]">
          <h1 className="max-w-[750px] text-[clamp(46px,7vw,100px)] font-bold leading-[0.94] tracking-[-0.045em] [font-stretch:116%] [overflow-wrap:anywhere]">{displayName}</h1>
          {bio && !longBio ? <p className="mt-[18px] max-w-[560px] whitespace-pre-line text-[22px] leading-[1.4]">{bio}</p> : null}
          {isPro(profile.membership) ? <p className="mt-3"><ProBadge /></p> : null}
          <div className="mt-6 flex flex-wrap gap-x-3.5 gap-y-3">
            {isOwner ? <Link href="/settings" className="btn btn-navy">Edit your profile</Link> : <MessageButton userId={profileId} name={firstName} className="btn btn-navy" />}
          </div>
        </div>
        <div className="h-[346px] max-md:hidden" />
        <LaneHero route="proj" lanes={lanes} background="Coral" label={skills.length > 0 ? "One stripe for each skill" : "One stripe"} />
      </section>

      <div className="wrap flex flex-wrap items-start gap-[clamp(32px,5vw,80px)] pb-28 pt-[88px]">
        <div className="min-w-0 flex-[2.4_1_560px] max-md:basis-full">
          {longBio ? (
            <>
              <h2 className="h2-sm">About</h2>
              <p className="mb-16 mt-[18px] max-w-[60ch] whitespace-pre-line text-[20px] leading-[1.5] [overflow-wrap:anywhere]">{bio}</p>
            </>
          ) : null}
          <h2 className="h2-sm">Projects</h2>
          {started.length > 0 ? (
            <div className="mt-6 grid gap-x-6 gap-y-10 md:grid-cols-2">
              {started.map((project) => <ProjectCover key={project.id} project={{ ...project, ...covers.get(project.id)! }} height="320px" />)}
            </div>
          ) : (
            <p className="lead mt-3.5">{isOwner ? "You haven't posted a project yet." : `${firstName} hasn't posted a project yet.`}</p>
          )}
        </div>
        <aside className="min-w-0 flex-[1_1_270px]">
          <h2 className="h2-sm">Work</h2>
          {experienceItems.length > 0 ? <div className="mt-3.5"><ExperienceTimeline items={experienceItems} /></div> : <p className="lead mt-3.5">Nothing added yet.</p>}
          {links.length > 0 ? (
            <ul className="mt-5 grid gap-1.5">
              {links.map((link) => <li key={link} className="[overflow-wrap:anywhere]"><a href={link} target="_blank" rel="noreferrer nofollow" className="link-inline">{link.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "")}</a></li>)}
            </ul>
          ) : null}
          {profile.createdAt ? <p className="small mt-3">On Kvelpo since {profile.createdAt.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</p> : null}
          {!isOwner ? <ReportButton targetType="profile" targetId={profileId} targetLabel={displayName} /> : null}
        </aside>
      </div>
    </main>
  );
}
