import { db } from "~/server/db";
import { chatSettings } from "~/server/db/schema";
import { chatContext, guard } from "~/server/chatRoute";
import { newInviteCode } from "~/server/team";

/** Reset link: the old one stops working at once. */
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return guard("Failed to reset invite link", async () => {
    const context = await chatContext((await params).id, "manager");
    if (context instanceof Response) return context;
    const inviteCode = newInviteCode(context.project.name);
    await db
      .insert(chatSettings)
      .values({ projectId: context.projectId, inviteCode })
      .onConflictDoUpdate({ target: chatSettings.projectId, set: { inviteCode } });
    return Response.json({ inviteCode });
  });
}
