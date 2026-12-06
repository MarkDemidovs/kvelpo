import { db } from "~/server/db";
import { chatContext, fail, guard } from "~/server/chatRoute";
import { displayName, removeFromTeam, systemMessage } from "~/server/team";

/** Leave the chat. The project spot stays filled. */
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return guard("Failed to leave chat", async () => {
    const context = await chatContext((await params).id);
    if (context instanceof Response) return context;
    if (context.access === "owner") return fail(400, "Hand ownership to another member before you leave.");
    await db.transaction(async (tx) => {
      await removeFromTeam(tx, context.projectId, context.userId, "left");
      await systemMessage(tx, context.projectId, `${await displayName(context.userId, tx)} left the chat.`);
    });
    return Response.json({ ok: true });
  });
}
