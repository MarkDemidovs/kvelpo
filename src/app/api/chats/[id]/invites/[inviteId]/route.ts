import { and, eq } from "drizzle-orm";
import { db } from "~/server/db";
import { chatInvites, notifications, profiles } from "~/server/db/schema";
import { chatContext, fail, guard, readBody } from "~/server/chatRoute";
import { addToTeam, deleteInvite, displayName } from "~/server/team";

type Params = { params: Promise<{ id: string; inviteId: string }> };

const RESEND_WAIT_MS = 10 * 60_000;

async function load(params: Params["params"]) {
  const { id, inviteId } = await params;
  const context = await chatContext(id, "manager");
  if (context instanceof Response) return context;
  const invite = await db
    .select()
    .from(chatInvites)
    .where(and(eq(chatInvites.id, Number(inviteId) || 0), eq(chatInvites.projectId, context.projectId)))
    .then((rows) => rows[0]);
  return invite ? { ...context, invite } : fail(404, "That invite is no longer pending.");
}

/** "resend" an invite, or "approve" a join request. */
export async function PATCH(request: Request, { params }: Params) {
  return guard("Failed to update invite", async () => {
    const context = await load(params);
    if (context instanceof Response) return context;
    const { userId, projectId, project, invite } = context;
    const { action } = await readBody(request);

    if (action === "approve" && invite.kind === "request") {
      const target = await db
        .select({ bannedAt: profiles.bannedAt })
        .from(profiles)
        .where(eq(profiles.clerkUserId, invite.clerkUserId))
        .then((rows) => rows[0]);
      if (target?.bannedAt) return fail(400, "That account can't join.");
      await db.transaction(async (tx) => {
        await deleteInvite(tx, invite);
        await addToTeam(tx, projectId, invite.clerkUserId, "link");
        await tx.insert(notifications).values({
          clerkUserId: invite.clerkUserId,
          projectId,
          type: "join_accepted",
          message: `You're in! Your request to join ${project.name} was approved.`,
        });
      });
      return Response.json({ ok: true });
    }

    if (action === "resend" && invite.kind === "invite") {
      if (Date.now() - invite.sentAt.getTime() < RESEND_WAIT_MS) return fail(429, "Sent just now. Try again in a few minutes.");
      const inviter = await displayName(userId);
      await db.transaction(async (tx) => {
        await tx
          .delete(notifications)
          .where(
            and(
              eq(notifications.projectId, projectId),
              eq(notifications.clerkUserId, invite.clerkUserId),
              eq(notifications.type, "chat_invite"),
            ),
          );
        await tx.update(chatInvites).set({ sentAt: new Date() }).where(eq(chatInvites.id, invite.id));
        await tx.insert(notifications).values({
          clerkUserId: invite.clerkUserId,
          projectId,
          type: "chat_invite",
          message: `${inviter} invited you to join ${project.name}.`,
          actorClerkUserId: userId,
        });
      });
      return Response.json({ ok: true });
    }

    return fail(400, "Unknown action.");
  });
}

/** Cancel an invite, or decline a join request. */
export async function DELETE(_request: Request, { params }: Params) {
  return guard("Failed to cancel invite", async () => {
    const context = await load(params);
    if (context instanceof Response) return context;
    await db.transaction((tx) => deleteInvite(tx, context.invite));
    return Response.json({ ok: true });
  });
}
