import { and, eq, sql } from "drizzle-orm";
import { db } from "~/server/db";
import { notifications, profiles, projectMembers, projects } from "~/server/db/schema";
import { chatContext, fail, guard, readBody } from "~/server/chatRoute";
import { displayName, removeFromTeam, systemMessage } from "~/server/team";
import { projectLimitFor } from "~/lib/membership";

type Params = { params: Promise<{ id: string; userId: string }> };
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/** Sets someone's member row; older accepted applicants can be in the team without one. */
async function setRole(tx: Tx, projectId: number, userId: string, role: "admin" | "member", joinedAt: Date) {
  const updated = await tx
    .update(projectMembers)
    .set({ role })
    .where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.clerkUserId, userId)))
    .returning({ id: projectMembers.id });
  if (updated.length === 0) await tx.insert(projectMembers).values({ projectId, clerkUserId: userId, role, joinedAt });
}

/** Change someone's access: "admin" or "member" (owner and admins), or "owner" (owner only). */
export async function PATCH(request: Request, { params }: Params) {
  return guard("Failed to change access", async () => {
    const { id, userId: targetId } = await params;
    const context = await chatContext(id, "manager");
    if (context instanceof Response) return context;
    const { userId, projectId, project, team } = context;

    const { access } = await readBody(request);
    if (access !== "owner" && access !== "admin" && access !== "member") return fail(400, "Unknown access level.");
    const target = team.find((entry) => entry.userId === targetId);
    if (!target) return fail(404, "That person is not in this chat.");
    if (target.access === "owner") return fail(403, "The owner's access can't be changed.");

    if (access !== "owner") {
      await db.transaction((tx) => setRole(tx, projectId, targetId, access, target.joinedAt));
      return Response.json({ ok: true });
    }

    if (context.access !== "owner") return fail(403, "Only the owner can hand over ownership.");

    const error = await db.transaction(async (tx) => {
      // The same lock as creating a project, so the plan limit can't be raced past.
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${targetId}))`);
      const profile = await tx.select().from(profiles).where(eq(profiles.clerkUserId, targetId)).then((rows) => rows[0]);
      if (!profile || profile.bannedAt) return "That person can't own a project.";
      const owned = await tx.select({ id: projects.id }).from(projects).where(eq(projects.clerkUserId, targetId));
      if (owned.length >= projectLimitFor(profile.membership)) {
        return "They already have as many projects as their plan allows.";
      }

      const moved = await tx
        .update(projects)
        .set({ clerkUserId: targetId })
        .where(and(eq(projects.id, projectId), eq(projects.clerkUserId, userId)))
        .returning({ id: projects.id });
      if (moved.length === 0) return "You no longer own this project.";

      await setRole(tx, projectId, userId, "admin", project.createdAt);
      await setRole(tx, projectId, targetId, "member", target.joinedAt);
      await systemMessage(tx, projectId, `${await displayName(targetId, tx)} is now the project owner.`);
      await tx.insert(notifications).values({
        clerkUserId: targetId,
        projectId,
        type: "ownership",
        message: `${await displayName(userId, tx)} made you the owner of ${project.name}.`,
      });
      return null;
    });

    return error ? fail(400, error) : Response.json({ ok: true });
  });
}

/** Remove from chat; with ?project=1 also from the project, which frees their spot. */
export async function DELETE(request: Request, { params }: Params) {
  return guard("Failed to remove member", async () => {
    const { id, userId: targetId } = await params;
    const context = await chatContext(id, "manager");
    if (context instanceof Response) return context;
    const { userId, projectId, project, team } = context;

    const target = team.find((entry) => entry.userId === targetId);
    if (!target) return fail(404, "That person is not in this chat.");
    if (target.access === "owner") return fail(403, "The owner can't be removed.");
    if (targetId === userId) return fail(400, "Use Leave chat to remove yourself.");
    const fromProject = new URL(request.url).searchParams.get("project") === "1";

    await db.transaction(async (tx) => {
      await removeFromTeam(tx, projectId, targetId, fromProject ? "project" : "chat");
      await systemMessage(tx, projectId, `${await displayName(targetId, tx)} was removed from the ${fromProject ? "project" : "chat"}.`);
      await tx.insert(notifications).values({
        clerkUserId: targetId,
        projectId,
        type: "removed",
        message: `You were removed from the ${fromProject ? "project" : "team chat of"} ${project.name}.`,
      });
    });
    return Response.json({ ok: true });
  });
}
