import "server-only";
import { sql } from "drizzle-orm";
import { db } from "~/server/db";
import { presence } from "~/server/db/schema";

const ONLINE_MS = 2 * 60_000;

/** Records that this person has Messages open. Writes at most once a minute. */
export async function touchPresence(userId: string) {
  try {
    await db
      .insert(presence)
      .values({ clerkUserId: userId, lastSeenAt: new Date() })
      .onConflictDoUpdate({
        target: presence.clerkUserId,
        set: { lastSeenAt: new Date() },
        setWhere: sql`${presence.lastSeenAt} < now() - interval '1 minute'`,
      });
  } catch (error) {
    // The online dot must never break reading a chat.
    console.error("Failed to record presence:", error);
  }
}

export const isOnline = (lastSeenAt: Date | undefined) => Boolean(lastSeenAt) && Date.now() - lastSeenAt!.getTime() < ONLINE_MS;
