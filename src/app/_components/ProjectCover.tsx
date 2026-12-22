import Link from "next/link";
import type { ReactNode } from "react";
import ProBadge from "./ProBadge";
import Stripes from "./Stripes";
import { coverOf, lanesFor, needsText } from "~/lib/cover";

export interface CoverProject {
  id: number;
  name: string;
  description?: string | null;
  coverShape?: string | null;
  coverBackground?: string | null;
  roles: { title: string; slotsNeeded: number }[];
  teamSize: number;
  featured?: boolean;
  ownerVerified?: boolean;
}

export const openSpots = (roles: { slotsNeeded: number }[]) => roles.reduce((sum, role) => sum + role.slotsNeeded, 0);

/** The stripes for a project: one filled lane per teammate, one outlined lane per open spot. */
export function ProjectStripes({ project, height, highlight, wide = false }: { project: CoverProject; height: string; highlight?: (roleTitle: string) => boolean; wide?: boolean }) {
  const { shape, background } = coverOf(project);
  const seats = project.roles.flatMap((role) => Array.from({ length: role.slotsNeeded }, () => role.title));
  const open = seats.length;
  return (
    <Stripes
      route={wide && shape === "s" ? "wide" : shape}
      lanes={lanesFor(background, project.teamSize, open, highlight ? (index) => highlight(seats[index]!) : undefined)}
      background={background}
      height={height}
      label={`${project.name}: ${project.teamSize} on the team, ${open} open ${open === 1 ? "spot" : "spots"}`}
    />
  );
}

export function ProjectCover({ project, height = "340px", highlight, wide = false, needs, children }: {
  project: CoverProject;
  height?: string;
  /** Fill the lanes of roles that match what the visitor is looking for. */
  highlight?: (roleTitle: string) => boolean;
  /** Takes two columns. */
  wide?: boolean;
  /** Replaces "Needs ...". */
  needs?: string;
  children?: ReactNode;
}) {
  const href = `/projects/${project.id}`;
  return (
    <article className={`min-w-0 ${wide ? "md:col-span-2" : ""}`}>
      <Link href={href} className="cover" tabIndex={-1} aria-hidden="true">
        <ProjectStripes project={project} height={height} highlight={highlight} wide={wide} />
      </Link>
      <h3 className="h3 mt-[18px]">
        <Link href={href} className="hover:text-accent-blue">{project.name}</Link>
        {project.featured ? <span className="ml-2.5 text-[16px] font-medium tracking-normal text-fg-secondary [font-stretch:100%]">Sponsored</span> : null}
        {project.ownerVerified ? <span className="ml-2.5 inline-flex align-middle"><ProBadge /></span> : null}
      </h3>
      {project.description ? <p className="mt-1.5 line-clamp-2 max-w-[520px] text-[18px] text-fg-secondary">{project.description}</p> : null}
      <p className="mt-2 text-[18px] font-[650]">{needs ?? needsText(project.roles)}</p>
      {children}
    </article>
  );
}

export function CoverSkeletons({ count = 6, height = 340 }: { count?: number; height?: number }) {
  return Array.from({ length: count }, (_, index) => (
    <div key={index} aria-hidden="true" className="animate-pulse">
      <div className="rounded-[10px] bg-dark-tertiary" style={{ height }} />
      <div className="mt-5 h-6 w-1/2 rounded bg-dark-tertiary" />
      <div className="mt-3 h-4 w-4/5 rounded bg-dark-tertiary" />
    </div>
  ));
}
