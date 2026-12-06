import { eq } from "drizzle-orm";
import { db } from "~/server/db";
import { messages } from "~/server/db/schema";
import { chatContext, guard } from "~/server/chatRoute";
import { displayName, systemMessage } from "~/server/team";

/** Clear chat history: every message, for everyone. */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return guard("Failed to clear chat history", async () => {
    const context = await chatContext((await params).id, "manager");
    if (context instanceof Response) return context;
    const name = await displayName(context.userId);
    await db.transaction(async (tx) => {
      await tx.delete(messages).where(eq(messages.projectId, context.projectId));
      await systemMessage(tx, context.projectId, `${name} cleared the chat history.`);
    });
    return Response.json({ ok: true });
  });
}
