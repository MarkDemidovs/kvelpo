import "server-only";
import { and, eq, gt, inArray } from "drizzle-orm";
import { db } from "~/server/db";
import { applications, profiles, projectMembers, projectRolesNeeded, projects } from "~/server/db/schema";
import { DELETED_USER_ID, getTeam } from "~/server/team";

export interface CoverData {
  /** Open roles only. */
  roles: { title: string; slotsNeeded: number }[];
  /** Everyone on the team, the owner included: one filled stripe each. */
  teamSize: number;
}

/** What the stripes on project covers need, for a whole list at once. */
export async function getCoverData(projectIds: number[]): Promise<Map<number, CoverData>> {
  const result = new Map<number, CoverData>(projectIds.map((id) => [id, { roles: [], teamSize: 1 }]));
  if (projectIds.length === 0) return result;

  const [owners, roles, members, accepted] = await Promise.all([
    db.select({ id: projects.id, userId: projects.clerkUserId }).from(projects).where(inArray(projects.id, projectIds)),
    db
      .select({ projectId: projectRolesNeeded.projectId, title: projectRolesNeeded.title, slotsNeeded: projectRolesNeeded.slotsNeeded })
      .from(projectRolesNeeded)
      .where(and(inArray(projectRolesNeeded.projectId, projectIds), gt(projectRolesNeeded.slotsNeeded, 0)))
      .orderBy(projectRolesNeeded.id),
    db
      .select({ projectId: projectMembers.projectId, userId: projectMembers.clerkUserId, removedAt: projectMembers.removedAt })
      .from(projectMembers)
      .where(inArray(projectMembers.projectId, projectIds)),
    db
      .select({ projectId: projectRolesNeeded.projectId, userId: applications.clerkUserId })
      .from(applications)
      .innerJoin(projectRolesNeeded, eq(applications.projectRoleNeededId, projectRolesNeeded.id))
      .where(and(inArray(projectRolesNeeded.projectId, projectIds), eq(applications.status, "accepted"))),
  ]);

  for (const { projectId, ...role } of roles) result.get(projectId)?.roles.push(role);

  // Same rules as getTeam: member rows and accepted applicants, minus anyone who left.
  for (const owner of owners) {
    const rows = members.filter((row) => row.projectId === owner.id);
    const gone = new Set(rows.filter((row) => row.removedAt).map((row) => row.userId));
    const team = new Set([owner.userId, ...rows.map((row) => row.userId), ...accepted.filter((row) => row.projectId === owner.id).map((row) => row.userId)]);
    for (const userId of team) if ((gone.has(userId) && userId !== owner.userId) || userId === DELETED_USER_ID) team.delete(userId);
    result.get(owner.id)!.teamSize = Math.max(1, team.size);
  }
  return result;
}

export interface PublicTeamMember {
  /** Null when this person's name isn't shown to visitors. */
  name: string | null;
  userId: string | null;
  roleTitle: string | null;
  owner: boolean;
}

/**
 * The team as visitors see it. Besides the owner, someone is named only if their
 * profile is public, they don't browse privately (which is on for under-18s) and
 * they aren't banned. People on the team see every name.
 */
export async function getPublicTeam(projectId: number, viewerId: string | null): Promise<PublicTeamMember[]> {
  const result = await getTeam(projectId);
  if (!result) return [];
  const viewerOnTeam = result.team.some((member) => member.userId === viewerId);
  const rows = await db
    .select({ userId: profiles.clerkUserId, name: profiles.fullName, isPublic: profiles.isPublic, browsePrivately: profiles.browsePrivately, bannedAt: profiles.bannedAt })
    .from(profiles)
    .where(inArray(profiles.clerkUserId, result.team.map((member) => member.userId)));
  const byId = new Map(rows.map((row) => [row.userId, row]));

  return result.team.map((member) => {
    const profile = byId.get(member.userId);
    const owner = member.access === "owner";
    const named = owner || viewerOnTeam || (profile?.isPublic && !profile.browsePrivately && !profile.bannedAt);
    const name = profile?.name?.trim();
    return {
      name: named && name ? name : null,
      userId: named ? member.userId : null,
      roleTitle: member.roleTitle,
      owner,
    };
  });
}
