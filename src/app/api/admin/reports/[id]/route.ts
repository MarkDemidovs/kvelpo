import { eq } from "drizzle-orm";
import { db } from "~/server/db";
import { notifications, profiles, projects, reports } from "~/server/db/schema";
import { getAdminUserId } from "~/server/admin";
import { sendReportResolved } from "~/server/emails";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const adminId = await getAdminUserId();
  if (!adminId) {
    // Same response as a missing route, so the admin API isn't advertised.
    return new Response("Not found", { status: 404 });
  }

  const id = parseInt((await params).id, 10);
  const body = (await req.json().catch(() => null)) as { status?: unknown } | null;
  const status = body?.status === "resolved" || body?.status === "open" ? body.status : null;
  if (isNaN(id) || !status) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  try {
    const [before] = await db.select().from(reports).where(eq(reports.id, id)).limit(1);
    if (!before) {
      return Response.json({ error: "Report not found" }, { status: 404 });
    }

    const [updated] = await db
      .update(reports)
      .set(
        status === "resolved"
          // The reporter's optional email is deleted as soon as the report is resolved.
          ? { status, resolvedAt: new Date(), resolvedBy: adminId, reporterEmail: null }
          : { status, resolvedAt: null, resolvedBy: null },
      )
      .where(eq(reports.id, id))
      .returning({ id: reports.id, status: reports.status });

    if (!updated) {
      return Response.json({ error: "Report not found" }, { status: 404 });
    }

    // Tell the reporter it has been reviewed (only on the first resolution).
    if (status === "resolved" && before.status !== "resolved") {
      let target = before.targetType === "project" ? "a project" : "a profile";
      if (before.targetType === "project") {
        const name = await db.select({ name: projects.name }).from(projects).where(eq(projects.id, Number(before.targetId))).then((rows) => rows[0]?.name);
        if (name) target = `the project "${name}"`;
      } else {
        const name = await db.select({ name: profiles.fullName }).from(profiles).where(eq(profiles.clerkUserId, before.targetId)).then((rows) => rows[0]?.name?.trim());
        if (name) target = `the profile of ${name}`;
      }

      if (before.reporterClerkUserId) {
        await db.insert(notifications).values({
          clerkUserId: before.reporterClerkUserId,
          type: "report_resolved",
          message: `We reviewed your report about ${target} and closed it. Thank you for helping keep kvelpo safe.`,
        });
      } else if (before.reporterEmail) {
        await sendReportResolved(before.reporterEmail, target);
      }
    }
    return Response.json(updated);
  } catch (error) {
    console.error("Error updating report:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
