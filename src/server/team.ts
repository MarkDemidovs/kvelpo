import "server-only";
import { randomBytes } from "node:crypto";
import { and, eq, gt, inArray, or, sql } from "drizzle-orm";
import { db } from "~/server/db";
import {
  applications,
  chatInvites,
  chatSettings,
  messages,
  notifications,
  profiles,
  projectMembers,
  projectRolesNeeded,
  projects,
} from "~/server/db/schema";
import { SYSTEM_SENDER_ID } from "~/server/chat";
import { shortName, type Access } from "~/lib/chat-settings";

/** Messages, applications and memberships of deleted accounts carry this instead of a Clerk id. */
export const DELETED_USER_ID = "deleted-user";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
type Database = typeof db | Tx;

export interface TeamEntry {
  userId: string;
  access: Access;
  joinedAt: Date;
  joinedVia: "owner" | "application" | "invite" | "link";
  /** The title of the role their accepted application filled. */
  roleTitle: string | null;
}

/**
 * Everyone in the team chat: the owner, member rows, and accepted applicants
 * (some older ones have no member row), minus anyone who left or was removed.
 */
export async function getTeam(projectId: number, database: Database = db): Promise<{ project: typeof projects.$inferSelect; team: TeamEntry[] } | null> {
  const project = await database.select().from(projects).where(eq(projects.id, projectId)).then((rows) => rows[0]);
  if (!project) return null;

  const rows = await database.select().from(projectMembers).where(eq(projectMembers.projectId, projectId));
  const accepted = await database
    .select({
      userId: applications.clerkUserId,
      title: projectRolesNeeded.title,
      createdAt: applications.createdAt,
      updatedAt: applications.updatedAt,
    })
    .from(applications)
    .innerJoin(projectRolesNeeded, eq(applications.projectRoleNeededId, projectRolesNeeded.id))
    .where(and(eq(projectRolesNeeded.projectId, projectId), eq(applications.status, "accepted")));

  const removed = new Set(rows.filter((row) => row.removedAt).map((row) => row.clerkUserId));
  const roleByUser = new Map(accepted.map((row) => [row.userId, row]));
  const team = new Map<string, TeamEntry>();

  for (const row of rows) {
    if (row.removedAt) continue;
    const application = roleByUser.get(row.clerkUserId);
    team.set(row.clerkUserId, {
      userId: row.clerkUserId,
      access: row.role === "admin" ? "admin" : "member",
      joinedAt: row.joinedAt,
      joinedVia: row.joinedVia === "invite" || row.joinedVia === "link" ? row.joinedVia : "application",
      roleTitle: application?.title ?? null,
    });
  }
  for (const row of accepted) {
    if (team.has(row.userId) || removed.has(row.userId)) continue;
    team.set(row.userId, {
      userId: row.userId,
      access: "member",
      joinedAt: row.updatedAt ?? row.createdAt,
      joinedVia: "application",
      roleTitle: row.title,
    });
  }

  const ownRow = rows.find((row) => row.clerkUserId === project.clerkUserId);
  team.set(project.clerkUserId, {
    userId: project.clerkUserId,
    access: "owner",
    joinedAt: ownRow?.joinedAt ?? project.createdAt,
    joinedVia: "owner",
    roleTitle: team.get(project.clerkUserId)?.roleTitle ?? null,
  });
  team.delete(DELETED_USER_ID);

  const order: Record<Access, number> = { owner: 0, admin: 1, member: 2 };
  return { project, team: [...team.values()].sort((a, b) => order[a.access] - order[b.access] || a.joinedAt.getTime() - b.joinedAt.getTime()) };
}

/** What `userId` may do in this project's chat, or null when they are not in it. */
export async function getAccess(projectId: number, userId: string): Promise<Access | null> {
  const result = await getTeam(projectId);
  return result?.team.find((entry) => entry.userId === userId)?.access ?? null;
}

export async function displayName(userId: string, database: Database = db): Promise<string> {
  const row = await database.select({ name: profiles.fullName }).from(profiles).where(eq(profiles.clerkUserId, userId)).then((rows) => rows[0]);
  return row?.name?.trim() ? row.name.trim() : "kvelpo member";
}

export async function systemMessage(database: Database, projectId: number, text: string) {
  await database.insert(messages).values({ projectId, clerkUserId: SYSTEM_SENDER_ID, message: text });
}

export async function getChatSettings(projectId: number) {
  return db.select().from(chatSettings).where(eq(chatSettings.projectId, projectId)).then((rows) => rows[0]);
}

export function newInviteCode(projectName: string): string {
  const slug = shortName(projectName).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]/g, "").slice(0, 24);
  return `${slug || "team"}-${randomBytes(8).toString("base64url")}`;
}

/** The project's invite code, created on first use. */
export async function ensureInviteCode(projectId: number, projectName: string): Promise<string> {
  const existing = await getChatSettings(projectId);
  if (existing?.inviteCode) return existing.inviteCode;
  await db
    .insert(chatSettings)
    .values({ projectId, inviteCode: newInviteCode(projectName) })
    .onConflictDoUpdate({
      target: chatSettings.projectId,
      set: { inviteCode: newInviteCode(projectName) },
      // Two requests at once: the first code wins.
      setWhere: sql`${chatSettings.inviteCode} is null`,
    });
  return (await getChatSettings(projectId))!.inviteCode!;
}

/**
 * Puts someone into the project team and its chat. With an open role, that role
 * is filled exactly as if an application had been accepted.
 */
export async function addToTeam(tx: Tx, projectId: number, userId: string, via: "invite" | "link", roleId: number | null = null) {
  let roleTitle: string | null = null;
  if (roleId !== null) {
    const [role] = await tx
      .update(projectRolesNeeded)
      .set({ slotsNeeded: sql`${projectRolesNeeded.slotsNeeded} - 1` })
      .where(and(eq(projectRolesNeeded.id, roleId), eq(projectRolesNeeded.projectId, projectId), gt(projectRolesNeeded.slotsNeeded, 0)))
      .returning({ title: projectRolesNeeded.title });
    // A role that filled up in the meantime doesn't block joining.
    if (role) {
      roleTitle = role.title;
      await tx.insert(applications).values({ clerkUserId: userId, projectRoleNeededId: roleId, status: "accepted" });
    }
  }

  const values = { joinedVia: via, joinedAt: new Date(), role: "member", removedAt: null, removalKind: null };
  const updated = await tx
    .update(projectMembers)
    .set(values)
    .where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.clerkUserId, userId)))
    .returning({ id: projectMembers.id });
  if (updated.length === 0) await tx.insert(projectMembers).values({ projectId, clerkUserId: userId, ...values });

  await tx.delete(chatInvites).where(and(eq(chatInvites.projectId, projectId), eq(chatInvites.clerkUserId, userId)));
  const name = await displayName(userId, tx);
  await systemMessage(tx, projectId, `${name} joined the team${roleTitle ? ` as ${roleTitle}` : ""}. Say hi! 👋`);
}

/**
 * Takes someone out of the chat, keeping a row that records why. With "project",
 * their accepted applications are closed too and those spots open up again.
 */
export async function removeFromTeam(tx: Tx, projectId: number, userId: string, kind: "left" | "chat" | "project") {
  const values = { role: "member", removedAt: new Date(), removalKind: kind };
  const updated = await tx
    .update(projectMembers)
    .set(values)
    .where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.clerkUserId, userId)))
    .returning({ id: projectMembers.id });
  if (updated.length === 0) await tx.insert(projectMembers).values({ projectId, clerkUserId: userId, ...values });

  if (kind !== "project") return;

  const roleIds = (
    await tx.select({ id: projectRolesNeeded.id }).from(projectRolesNeeded).where(eq(projectRolesNeeded.projectId, projectId))
  ).map((row) => row.id);
  if (roleIds.length === 0) return;

  const closed = await tx
    .update(applications)
    .set({ status: "removed" })
    .where(and(eq(applications.clerkUserId, userId), eq(applications.status, "accepted"), inArray(applications.projectRoleNeededId, roleIds)))
    .returning({ roleId: applications.projectRoleNeededId });
  for (const { roleId } of closed) {
    await tx
      .update(projectRolesNeeded)
      .set({ slotsNeeded: sql`${projectRolesNeeded.slotsNeeded} + 1` })
      .where(eq(projectRolesNeeded.id, roleId));
  }
}

/** Removes an invite or join request together with the notifications about it. */
export async function deleteInvite(tx: Tx, invite: { id: number; projectId: number; clerkUserId: string }) {
  await tx.delete(chatInvites).where(eq(chatInvites.id, invite.id));
  await tx.delete(notifications).where(
    and(
      eq(notifications.projectId, invite.projectId),
      or(
        and(eq(notifications.type, "chat_invite"), eq(notifications.clerkUserId, invite.clerkUserId)),
        and(eq(notifications.type, "join_request"), eq(notifications.actorClerkUserId, invite.clerkUserId)),
      ),
    ),
  );
}
