import { auth } from "@clerk/nextjs/server";
import { and, eq, gt, isNull, sql } from "drizzle-orm";
import { db } from "~/server/db";
import { notifications, profiles, projects, reports } from "~/server/db/schema";
import { isReportReason, isReportTargetType, MAX_REPORT_DETAILS } from "~/lib/reports";
import { isValidEmail } from "~/lib/support";
import { hashIp } from "~/server/ip";
import { sendReportReceived } from "~/server/emails";

const MAX_REPORTS_PER_DAY = 10;
// Signed-out reporters are limited per (hashed) IP, and overall, to keep spam out.
const MAX_ANONYMOUS_REPORTS_PER_IP_PER_DAY = 5;
const MAX_ANONYMOUS_REPORTS_PER_DAY = 200;

/**
 * Anyone can report a project or profile, signed in or not (Digital Services
 * Act notice-and-action). The reporter gets a confirmation on screen, a
 * notification if signed in, and an email if they gave an address.
 */
export async function POST(req: Request) {
  const { userId } = await auth();

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const targetType = body?.targetType;
  const rawTargetId = typeof body?.targetId === "string" || typeof body?.targetId === "number" ? String(body.targetId).trim() : "";
  const reason = body?.reason;
  const details = typeof body?.details === "string" ? body.details.trim() : "";
  const email = !userId && typeof body?.email === "string" ? body.email.trim() : "";
  const honeypot = typeof body?.website === "string" ? body.website.trim() : "";

  // Honeypot: a field hidden from people that bots tend to fill in.
  if (honeypot) {
    return Response.json({ ok: true }, { status: 201 });
  }

  if (!isReportTargetType(targetType) || !rawTargetId || rawTargetId.length > 256) {
    return Response.json({ error: "Invalid report target" }, { status: 400 });
  }
  if (!isReportReason(reason)) {
    return Response.json({ error: "Please pick a reason" }, { status: 400 });
  }
  if (details.length > MAX_REPORT_DETAILS) {
    return Response.json({ error: `Details must be at most ${MAX_REPORT_DETAILS} characters` }, { status: 400 });
  }
  if (email && !isValidEmail(email)) {
    return Response.json({ error: "That email address doesn't look right. You can also leave it empty." }, { status: 400 });
  }

  const ipHash = userId ? null : hashIp(req);

  try {
    // The target must exist, and people can't report their own content.
    let targetLabel = "";
    let targetProjectId: number | null = null;
    if (targetType === "project") {
      const projectId = Number(rawTargetId);
      const project = Number.isInteger(projectId)
        ? await db
            .select({ ownerId: projects.clerkUserId, isPublic: projects.isPublic, name: projects.name })
            .from(projects)
            .where(eq(projects.id, projectId))
            .then((rows) => rows[0])
        : undefined;
      if (!project || (!project.isPublic && project.ownerId !== userId)) {
        return Response.json({ error: "Project not found" }, { status: 404 });
      }
      if (userId && project.ownerId === userId) {
        return Response.json({ error: "You can't report your own project" }, { status: 400 });
      }
      targetLabel = `the project "${project.name}"`;
      targetProjectId = projectId;
    } else {
      if (userId && rawTargetId === userId) {
        return Response.json({ error: "You can't report your own profile" }, { status: 400 });
      }
      const profile = await db
        .select({ id: profiles.id, name: profiles.fullName })
        .from(profiles)
        .where(eq(profiles.clerkUserId, rawTargetId))
        .then((rows) => rows[0]);
      if (!profile) {
        return Response.json({ error: "Profile not found" }, { status: 404 });
      }
      targetLabel = profile.name?.trim() ? `the profile of ${profile.name.trim()}` : "a profile";
    }

    const result = await db.transaction(async (tx) => {
      // Serialize per reporter so the duplicate/daily-limit checks hold under
      // concurrent submissions.
      const limiter = userId ?? ipHash ?? "anonymous";
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${"report:" + limiter}))`);

      const sameReporter = userId
        ? eq(reports.reporterClerkUserId, userId)
        : ipHash
          ? and(isNull(reports.reporterClerkUserId), eq(reports.ipHash, ipHash))
          : sql`false`;

      const [existing] = await tx
        .select({ id: reports.id })
        .from(reports)
        .where(and(sameReporter, eq(reports.targetType, targetType), eq(reports.targetId, rawTargetId), eq(reports.status, "open")))
        .limit(1);
      if (existing) {
        return "duplicate" as const;
      }

      const [recent] = await tx
        .select({ count: sql<number>`count(*)::int` })
        .from(reports)
        .where(and(sameReporter, gt(reports.createdAt, sql`now() - interval '1 day'`)));
      if ((recent?.count ?? 0) >= (userId ? MAX_REPORTS_PER_DAY : MAX_ANONYMOUS_REPORTS_PER_IP_PER_DAY)) {
        return "limited" as const;
      }

      if (!userId) {
        const [allAnonymous] = await tx
          .select({ count: sql<number>`count(*)::int` })
          .from(reports)
          .where(and(isNull(reports.reporterClerkUserId), gt(reports.createdAt, sql`now() - interval '1 day'`)));
        if ((allAnonymous?.count ?? 0) >= MAX_ANONYMOUS_REPORTS_PER_DAY) {
          return "limited" as const;
        }
      }

      await tx.insert(reports).values({
        reporterClerkUserId: userId ?? null,
        reporterEmail: email || null,
        ipHash,
        targetType,
        targetId: rawTargetId,
        reason,
        details: details.length > 0 ? details : null,
      });

      // Confirmation for signed-in reporters: a notification that we have it.
      if (userId) {
        await tx.insert(notifications).values({
          clerkUserId: userId,
          projectId: targetProjectId,
          type: "report_received",
          message: `We received your report about ${targetLabel}. A member of the kvelpo team will review it, and we'll let you know when we have.`,
        });
      }
      return "created" as const;
    });

    if (result === "duplicate") {
      // Not an error from the reporter's point of view: it's already queued.
      return Response.json({ ok: true, alreadyReported: true });
    }
    if (result === "limited") {
      return Response.json({ error: "There have been a lot of reports today. Please try again tomorrow, or write to legal@kvelpo.com." }, { status: 429 });
    }

    const emailed = email ? await sendReportReceived(email, targetLabel) : false;
    return Response.json({ ok: true, emailed }, { status: 201 });
  } catch (error) {
    console.error("Error creating report:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
