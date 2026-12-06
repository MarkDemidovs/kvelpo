import { and, eq, ilike, isNull } from "drizzle-orm";
import { db } from "~/server/db";
import { chatInvites, notifications, profiles, projectRolesNeeded } from "~/server/db/schema";
import { chatContext, fail, guard, readBody } from "~/server/chatRoute";
import { displayName } from "~/server/team";
import { isMinor, sharesProject } from "~/server/minors";

type Params = { params: Promise<{ id: string }> };

const MAX_PENDING = 20;

/** Find people to invite by name. Only public profiles show up. */
export async function GET(request: Request, { params }: Params) {
  return guard("Failed to search people", async () => {
    const context = await chatContext((await params).id, "manager");
    if (context instanceof Response) return context;
    const query = (new URL(request.url).searchParams.get("q") ?? "").trim().slice(0, 80);
    if (query.length < 2) return Response.json([]);

    const inTeam = new Set(context.team.map((entry) => entry.userId));
    const found = await db
      .select({ userId: profiles.clerkUserId, name: profiles.fullName, skills: profiles.skills })
      .from(profiles)
      .where(and(eq(profiles.isPublic, true), isNull(profiles.bannedAt), ilike(profiles.fullName, `%${query.replace(/[\\%_]/g, "\\$&")}%`)))
      .limit(30);

    return Response.json(
      found
        .filter((person) => !inTeam.has(person.userId))
        .slice(0, 8)
        .map((person) => ({
          userId: person.userId,
          name: person.name,
          skills: Array.isArray(person.skills) ? (person.skills as string[]).slice(0, 3) : [],
        })),
    );
  });
}

/** Invite someone with a kvelpo account. They accept or decline in their inbox. */
export async function POST(request: Request, { params }: Params) {
  return guard("Failed to send invite", async () => {
    const context = await chatContext((await params).id, "manager");
    if (context instanceof Response) return context;
    const { userId, projectId, project, team } = context;

    const body = await readBody(request);
    const targetId = typeof body.userId === "string" ? body.userId : "";
    const roleId = typeof body.roleId === "number" && Number.isInteger(body.roleId) ? body.roleId : null;
    if (team.some((entry) => entry.userId === targetId)) return fail(400, "They are already in the team.");

    const target = await db.select().from(profiles).where(eq(profiles.clerkUserId, targetId)).then((rows) => rows[0]);
    if (!target?.isPublic || target.bannedAt) return fail(404, "That person can't be invited.");

    // The same protection for under-18s as for direct messages.
    const [meMinor, targetMinor] = await Promise.all([isMinor(userId), isMinor(targetId)]);
    if (meMinor !== targetMinor && !(await sharesProject(userId, targetId))) {
      return fail(403, "To protect people under 18, they can't be invited directly. They can still apply to your project.");
    }

    if (roleId !== null) {
      const role = await db
        .select({ slots: projectRolesNeeded.slotsNeeded })
        .from(projectRolesNeeded)
        .where(and(eq(projectRolesNeeded.id, roleId), eq(projectRolesNeeded.projectId, projectId)))
        .then((rows) => rows[0]);
      if (!role || role.slots <= 0) return fail(400, "That role is no longer open.");
    }

    const existing = await db
      .select({ userId: chatInvites.clerkUserId })
      .from(chatInvites)
      .where(eq(chatInvites.projectId, projectId));
    if (existing.some((invite) => invite.userId === targetId)) return fail(400, "There is already a pending invite or request for them.");
    if (existing.length >= MAX_PENDING) return fail(400, "Too many pending invites. Cancel some first.");

    const inviter = await displayName(userId);
    await db.transaction(async (tx) => {
      await tx.insert(chatInvites).values({ projectId, clerkUserId: targetId, invitedByClerkUserId: userId, kind: "invite", roleId });
      await tx.insert(notifications).values({
        clerkUserId: targetId,
        projectId,
        type: "chat_invite",
        message: `${inviter} invited you to join ${project.name}.`,
        actorClerkUserId: userId,
      });
    });
    return Response.json({ ok: true }, { status: 201 });
  });
}
