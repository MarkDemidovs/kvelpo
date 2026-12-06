import { and, eq, gt, inArray } from "drizzle-orm";
import { db } from "~/server/db";
import { chatInvites, chatPreferences, chatSettings, presence, profiles, projectRolesNeeded } from "~/server/db/schema";
import { chatContext, fail, guard, readBody } from "~/server/chatRoute";
import { displayName, ensureInviteCode, getChatSettings, systemMessage } from "~/server/team";
import { isOnline, touchPresence } from "~/server/presence";
import {
  CHAT_DESCRIPTION_MAX,
  CHAT_NAME_MAX,
  canManage,
  isNotifyFor,
  type ChatDetails,
  type PendingInvite,
  type TeamMember,
} from "~/lib/chat-settings";

type Params = { params: Promise<{ id: string }> };

/** Everything the chat settings page shows. */
export async function GET(_request: Request, { params }: Params) {
  return guard("Failed to load chat settings", async () => {
    const context = await chatContext((await params).id);
    if (context instanceof Response) return context;
    const { userId, projectId, project, team, access } = context;
    await touchPresence(userId);

    const manager = canManage(access);
    const invites = manager ? await db.select().from(chatInvites).where(eq(chatInvites.projectId, projectId)) : [];
    const roles = await db
      .select({ id: projectRolesNeeded.id, title: projectRolesNeeded.title, slots: projectRolesNeeded.slotsNeeded })
      .from(projectRolesNeeded)
      .where(eq(projectRolesNeeded.projectId, projectId));

    const ids = [...team.map((entry) => entry.userId), ...invites.map((invite) => invite.clerkUserId)];
    const people = await db.select().from(profiles).where(inArray(profiles.clerkUserId, ids));
    const profileById = new Map(people.map((person) => [person.clerkUserId, person]));
    const nameOf = (id: string) => profileById.get(id)?.fullName?.trim() ?? "";
    const seen = await db
      .select()
      .from(presence)
      .where(and(inArray(presence.clerkUserId, ids), gt(presence.lastSeenAt, new Date(Date.now() - 10 * 60_000))));
    const seenById = new Map(seen.map((row) => [row.clerkUserId, row.lastSeenAt]));

    const members = team.map<TeamMember>((entry) => {
      const profile = profileById.get(entry.userId);
      const isYou = entry.userId === userId;
      const visible = Boolean(profile && (profile.isPublic || isYou) && !profile.bannedAt);
      const howJoined = {
        owner: "Owns the project",
        application: access === "owner" ? "Applied · you accepted" : "Applied · accepted by the owner",
        invite: "Invited to the chat",
        link: "Invite link",
      }[entry.joinedVia];
      return {
        userId: entry.userId,
        name: nameOf(entry.userId) || "kvelpo member",
        isYou,
        // People who browse privately never show as online to others.
        online: isYou || (!profile?.browsePrivately && isOnline(seenById.get(entry.userId))),
        role: entry.roleTitle ?? (entry.access === "owner" ? "Project owner" : "Team member"),
        access: entry.access,
        joinedAt: entry.joinedAt.toISOString(),
        howJoined,
        spotFilled: entry.roleTitle,
        bio: visible ? (profile?.bio ?? null) : null,
        skills:
          visible && Array.isArray(profile?.skills) ? profile.skills.filter((skill): skill is string => typeof skill === "string") : [],
        onKvelpoSince: profile?.createdAt.toISOString() ?? null,
      };
    });

    const titleById = new Map(roles.map((role) => [role.id, role.title]));
    const pending = invites
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map<PendingInvite>((invite) => ({
        id: invite.id,
        userId: invite.clerkUserId,
        name: nameOf(invite.clerkUserId) || "kvelpo member",
        kind: invite.kind === "request" ? "request" : "invite",
        roleTitle: invite.roleId === null ? null : (titleById.get(invite.roleId) ?? null),
        sentAt: invite.sentAt.toISOString(),
      }));

    const inviteCode = manager ? await ensureInviteCode(projectId, project.name) : null;
    const settings = await getChatSettings(projectId);
    const preference = await db
      .select()
      .from(chatPreferences)
      .where(and(eq(chatPreferences.projectId, projectId), eq(chatPreferences.clerkUserId, userId)))
      .then((rows) => rows[0]);

    const details: ChatDetails = {
      projectId,
      projectName: project.name,
      name: settings?.chatName ?? project.name,
      description: settings?.description ?? "",
      access,
      members,
      pending,
      inviteCode,
      inviteApproval: settings?.inviteApproval ?? true,
      openRoles: manager ? roles.filter((role) => role.slots > 0).map(({ id, title }) => ({ id, title })) : [],
      muted: preference?.muted ?? false,
      notifyFor: isNotifyFor(preference?.notifyFor) ? preference.notifyFor : "all",
    };
    return Response.json(details);
  });
}

/** Owner and admins: chat name, description and the approval switch. */
export async function PATCH(request: Request, { params }: Params) {
  return guard("Failed to save chat settings", async () => {
    const context = await chatContext((await params).id, "manager");
    if (context instanceof Response) return context;
    const { userId, projectId, project } = context;
    const body = await readBody(request);
    const updates: Partial<Omit<typeof chatSettings.$inferInsert, "projectId">> = {};

    if ("name" in body) {
      const name = typeof body.name === "string" ? body.name.trim() : "";
      if (!name) return fail(400, "The chat needs a name.");
      // A long project name can be kept as it is; only new chat names are limited.
      if (name !== project.name && name.length > CHAT_NAME_MAX) {
        return fail(400, `The chat name can be at most ${CHAT_NAME_MAX} characters.`);
      }
      // Saving the project's own name keeps following it if the project is renamed.
      updates.chatName = name === project.name ? null : name;
    }
    if ("description" in body) {
      const description = typeof body.description === "string" ? body.description.trim() : "";
      if (description.length > CHAT_DESCRIPTION_MAX) {
        return fail(400, `The description can be at most ${CHAT_DESCRIPTION_MAX} characters.`);
      }
      updates.description = description || null;
    }
    if (typeof body.inviteApproval === "boolean") updates.inviteApproval = body.inviteApproval;
    if (Object.keys(updates).length === 0) return fail(400, "Nothing to save.");

    const before = await getChatSettings(projectId);
    await db
      .insert(chatSettings)
      .values({ projectId, ...updates })
      .onConflictDoUpdate({ target: chatSettings.projectId, set: updates });

    const oldName = before?.chatName ?? project.name;
    const newName = "chatName" in updates ? (updates.chatName ?? project.name) : oldName;
    if (newName !== oldName) {
      await systemMessage(db, projectId, `${await displayName(userId)} renamed the chat to "${newName}".`);
    }
    return Response.json({ ok: true });
  });
}
