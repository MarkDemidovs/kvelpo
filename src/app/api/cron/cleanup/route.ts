import { and, eq, lt, isNotNull } from "drizzle-orm";
import { db } from "~/server/db";
import { moderationActions, notifications, reports, supportMessages } from "~/server/db/schema";

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Weekly (see vercel.json): deletes data that has outlived the retention periods
 * promised in the Privacy Policy and the Data Retention Policy.
 *   - notifications: 6 months
 *   - support messages: 12 months
 *   - resolved reports: 12 months after resolution
 *   - moderation log: 3 years
 * Vercel calls this with `Authorization: Bearer $CRON_SECRET`; without that
 * secret set, nobody can run it.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ago = (days: number) => new Date(Date.now() - days * DAY_MS);

  try {
    const oldNotifications = await db.delete(notifications).where(lt(notifications.createdAt, ago(183))).returning({ id: notifications.id });
    const oldSupport = await db.delete(supportMessages).where(lt(supportMessages.createdAt, ago(365))).returning({ id: supportMessages.id });
    const oldReports = await db
      .delete(reports)
      .where(and(eq(reports.status, "resolved"), isNotNull(reports.resolvedAt), lt(reports.resolvedAt, ago(365))))
      .returning({ id: reports.id });
    const oldLog = await db.delete(moderationActions).where(lt(moderationActions.createdAt, ago(3 * 365))).returning({ id: moderationActions.id });

    return Response.json({
      ok: true,
      deleted: {
        notifications: oldNotifications.length,
        supportMessages: oldSupport.length,
        reports: oldReports.length,
        moderationActions: oldLog.length,
      },
    });
  } catch (error) {
    console.error("Retention cleanup failed:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
