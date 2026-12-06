import { auth } from "@clerk/nextjs/server";
import { and, eq } from "drizzle-orm";
import { db } from "~/server/db";
import { chatInvites } from "~/server/db/schema";
import { fail, guard } from "~/server/chatRoute";

/** Invites waiting for my answer, for the inbox. */
export async function GET() {
  return guard("Failed to list invites", async () => {
    const { userId } = await auth();
    if (!userId) return fail(401, "Please sign in.");
    const rows = await db
      .select({ id: chatInvites.id, projectId: chatInvites.projectId })
      .from(chatInvites)
      .where(and(eq(chatInvites.clerkUserId, userId), eq(chatInvites.kind, "invite")));
    return Response.json(rows);
  });
}
