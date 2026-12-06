import { db } from "~/server/db";
import { chatPreferences } from "~/server/db/schema";
import { chatContext, fail, guard, readBody } from "~/server/chatRoute";
import { isNotifyFor } from "~/lib/chat-settings";

/** Mute and "Notify me about": each person's own, for this chat only. */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return guard("Failed to save notification settings", async () => {
    const context = await chatContext((await params).id);
    if (context instanceof Response) return context;
    const body = await readBody(request);
    const updates: { muted?: boolean; notifyFor?: string } = {};
    if (typeof body.muted === "boolean") updates.muted = body.muted;
    if (isNotifyFor(body.notifyFor)) updates.notifyFor = body.notifyFor;
    if (Object.keys(updates).length === 0) return fail(400, "Nothing to save.");

    await db
      .insert(chatPreferences)
      .values({ projectId: context.projectId, clerkUserId: context.userId, ...updates })
      .onConflictDoUpdate({ target: [chatPreferences.projectId, chatPreferences.clerkUserId], set: updates });
    return Response.json({ ok: true });
  });
}
