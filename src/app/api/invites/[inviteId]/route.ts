import { auth } from "@clerk/nextjs/server";
import { and, eq } from "drizzle-orm";
import { db } from "~/server/db";
import { chatInvites, profiles } from "~/server/db/schema";
import { fail, guard, readBody } from "~/server/chatRoute";
import { addToTeam, deleteInvite } from "~/server/team";

/** Accept or decline an invite sent to me. */
export async function POST(request: Request, { params }: { params: Promise<{ inviteId: string }> }) {
  return guard("Failed to answer invite", async () => {
    const { userId } = await auth();
    if (!userId) return fail(401, "Please sign in.");
    const { accept } = await readBody(request);
    if (typeof accept !== "boolean") return fail(400, "Accept or decline?");

    const invite = await db
      .select()
      .from(chatInvites)
      .where(
        and(eq(chatInvites.id, Number((await params).inviteId) || 0), eq(chatInvites.clerkUserId, userId), eq(chatInvites.kind, "invite")),
      )
      .then((rows) => rows[0]);
    if (!invite) return fail(404, "That invite is no longer available.");

    const me = await db.select({ bannedAt: profiles.bannedAt }).from(profiles).where(eq(profiles.clerkUserId, userId)).then((rows) => rows[0]);
    if (me?.bannedAt) return fail(403, "Your account can't join projects.");

    await db.transaction(async (tx) => {
      await deleteInvite(tx, invite);
      if (accept) await addToTeam(tx, invite.projectId, userId, "invite", invite.roleId);
    });
    return Response.json({ ok: true, projectId: invite.projectId });
  });
}
