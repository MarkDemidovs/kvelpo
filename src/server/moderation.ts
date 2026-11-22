import "server-only";
import { db } from "~/server/db";
import { clerkClient } from "@clerk/nextjs/server";
import { COMPANY } from "~/lib/company";
import { moderationActions } from "~/server/db/schema";
import { sendModerationNotice, type ModerationNotice } from "~/server/emails";

export type ModerationAction = "edit" | "delete" | "warn" | "ban" | "unban";

export const MAX_MODERATION_REASON = 1000;

/** Added to every in-app moderation notice so the person knows how to appeal. */
export const APPEAL_NOTE = ` If you think this was a mistake, you can appeal within 6 months by writing to ${COMPANY.legalEmail} (see the Terms, section 5.5).`;

/**
 * Also emails the statement of reasons (warning, suspension, removal), because a
 * suspended person can't sign in to read it in the app. Best effort: it never
 * fails the moderation action itself.
 */
export async function emailModerationNotice(clerkUserId: string, notice: ModerationNotice): Promise<void> {
  try {
    const client = await clerkClient();
    const user = await client.users.getUser(clerkUserId);
    const email = user.emailAddresses.find((address) => address.id === user.primaryEmailAddressId)?.emailAddress ?? user.emailAddresses[0]?.emailAddress;
    if (email) await sendModerationNotice(email, notice);
  } catch (error) {
    console.error("Failed to email moderation notice:", error);
  }
}

type LogEntry = {
  adminClerkUserId: string;
  action: ModerationAction;
  targetClerkUserId?: string | null;
  projectId?: number | null;
  projectName?: string | null;
  reason?: string | null;
};

type Executor = Pick<typeof db, "insert">;

/** Records an admin action in the audit log shown on /admin. */
export async function logModerationAction(entry: LogEntry, executor: Executor = db): Promise<void> {
  await executor.insert(moderationActions).values({
    adminClerkUserId: entry.adminClerkUserId,
    action: entry.action,
    targetClerkUserId: entry.targetClerkUserId ?? null,
    projectId: entry.projectId ?? null,
    projectName: entry.projectName ?? null,
    reason: entry.reason ?? null,
  });
}

/** Trims a free-text reason from a request body; "" when missing. */
export function readReason(body: Record<string, unknown> | null): string {
  const value = body?.reason;
  return typeof value === "string" ? value.trim() : "";
}
