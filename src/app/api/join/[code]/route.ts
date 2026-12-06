import { auth } from "@clerk/nextjs/server";
import { and, eq } from "drizzle-orm";
import { db } from "~/server/db";
import { chatInvites, chatSettings, notifications, profiles, projectMembers } from "~/server/db/schema";
import { fail, guard } from "~/server/chatRoute";
import { addToTeam, displayName, getTeam } from "~/server/team";
import { canManage } from "~/lib/chat-settings";

type Params = { params: Promise<{ code: string }> };

const DEAD_LINK = "This invite link doesn't work any more.";

async function load(params: Params["params"]) {
  const { userId } = await auth();
  if (!userId) return fail(401, "Please sign in.");
  const { code } = await params;

  const link = await db.select().from(chatSettings).where(eq(chatSettings.inviteCode, code)).then((rows) => rows[0]);
  const result = link ? await getTeam(link.projectId) : null;
  if (!link || !result) return fail(404, DEAD_LINK);

  const owner = await db
    .select({ bannedAt: profiles.bannedAt })
    .from(profiles)
    .where(eq(profiles.clerkUserId, result.project.clerkUserId))
    .then((rows) => rows[0]);
  if (owner?.bannedAt) return fail(404, DEAD_LINK);

  const pending = await db
    .select()
    .from(chatInvites)
    .where(and(eq(chatInvites.projectId, link.projectId), eq(chatInvites.clerkUserId, userId)))
    .then((rows) => rows[0]);
  const membership = await db
    .select({ removalKind: projectMembers.removalKind })
    .from(projectMembers)
    .where(and(eq(projectMembers.projectId, link.projectId), eq(projectMembers.clerkUserId, userId)))
    .then((rows) => rows[0]);
  // Someone who was removed can't walk straight back in, whatever the switch says.
  const removed = membership?.removalKind === "chat" || membership?.removalKind === "project";

  return {
    userId,
    projectId: link.projectId,
    project: result.project,
    team: result.team,
    name: link.chatName ?? result.project.name,
    needsApproval: link.inviteApproval || removed,
    member: result.team.some((entry) => entry.userId === userId),
    // A direct invite is already the team's yes.
    invited: pending?.kind === "invite" ? pending : null,
    requested: pending?.kind === "request",
  };
}

/** What the join page shows before anyone presses the button. */
export async function GET(_request: Request, { params }: Params) {
  return guard("Failed to read invite link", async () => {
    const link = await load(params);
    if (link instanceof Response) return link;
    return Response.json({
      projectId: link.projectId,
      projectName: link.project.name,
      chatName: link.name,
      memberCount: link.team.length,
      needsApproval: link.needsApproval && !link.invited,
      member: link.member,
      requested: link.requested,
    });
  });
}

/** Join, or ask to join when approval is on. */
export async function POST(_request: Request, { params }: Params) {
  return guard("Failed to join with invite link", async () => {
    const link = await load(params);
    if (link instanceof Response) return link;
    const { userId, projectId, project, invited } = link;
    if (link.member) return Response.json({ status: "joined", projectId });

    const me = await db.select({ bannedAt: profiles.bannedAt }).from(profiles).where(eq(profiles.clerkUserId, userId)).then((rows) => rows[0]);
    if (me?.bannedAt) return fail(403, "Your account can't join projects.");

    if (invited || !link.needsApproval) {
      await db.transaction((tx) => addToTeam(tx, projectId, userId, invited ? "invite" : "link", invited?.roleId ?? null));
      return Response.json({ status: "joined", projectId });
    }

    if (!link.requested) {
      const name = await displayName(userId);
      await db.transaction(async (tx) => {
        const created = await tx
          .insert(chatInvites)
          .values({ projectId, clerkUserId: userId, kind: "request" })
          .onConflictDoNothing()
          .returning({ id: chatInvites.id });
        if (created.length === 0) return;
        await tx.insert(notifications).values(
          link.team
            .filter((entry) => canManage(entry.access))
            .map((entry) => ({
              clerkUserId: entry.userId,
              projectId,
              type: "join_request",
              message: `${name} asked to join ${project.name}.`,
              actorClerkUserId: userId,
            })),
        );
      });
    }
    return Response.json({ status: "requested", projectId });
  });
}
