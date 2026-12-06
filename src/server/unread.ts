import "server-only";
import { and, desc, eq, gt, ne } from "drizzle-orm";
import { db } from "~/server/db";
import { chatPreferences, messages } from "~/server/db/schema";
import { SYSTEM_SENDER_ID } from "~/server/chat";
import { mentions } from "~/lib/chat-settings";

/** Chats nobody has opened yet only count messages this recent as unread. */
const NEVER_OPENED_WINDOW_MS = 7 * 24 * 60 * 60_000;

/** Remembers the newest message this person has seen. Only writes when it moves forward. */
export async function markRead(projectId: number, userId: string, newest: Date) {
  const preference = await db
    .select({ lastReadAt: chatPreferences.lastReadAt })
    .from(chatPreferences)
    .where(and(eq(chatPreferences.projectId, projectId), eq(chatPreferences.clerkUserId, userId)))
    .then((rows) => rows[0]);
  if (preference?.lastReadAt && preference.lastReadAt >= newest) return;
  await db
    .insert(chatPreferences)
    .values({ projectId, clerkUserId: userId, lastReadAt: newest })
    .onConflictDoUpdate({ target: [chatPreferences.projectId, chatPreferences.clerkUserId], set: { lastReadAt: newest } });
}

/** Whether the chat gets an unread dot, following the person's mute and notify settings. */
export async function hasUnread(
  projectId: number,
  userId: string,
  fullName: string,
  preference: typeof chatPreferences.$inferSelect | undefined,
): Promise<boolean> {
  if (preference?.muted || preference?.notifyFor === "none") return false;
  const since = preference?.lastReadAt ?? new Date(Date.now() - NEVER_OPENED_WINDOW_MS);
  const onlyMentions = preference?.notifyFor === "mentions";
  const rows = await db
    .select({ message: messages.message })
    .from(messages)
    .where(
      and(
        eq(messages.projectId, projectId),
        gt(messages.createdAt, since),
        ne(messages.clerkUserId, userId),
        ne(messages.clerkUserId, SYSTEM_SENDER_ID),
      ),
    )
    .orderBy(desc(messages.createdAt))
    .limit(onlyMentions ? 100 : 1);
  return onlyMentions ? rows.some((row) => mentions(row.message, fullName)) : rows.length > 0;
}
