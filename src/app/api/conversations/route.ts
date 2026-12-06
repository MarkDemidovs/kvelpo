import { auth } from "@clerk/nextjs/server";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "~/server/db";
import { applications, chatPreferences, chatSettings, profiles, projectMembers, projectRolesNeeded, projects } from "~/server/db/schema";
import { getTeam } from "~/server/team";
import { touchPresence } from "~/server/presence";
import { hasUnread } from "~/server/unread";
import type { ChatSummary } from "~/lib/chat-settings";

/** The team chats I'm in. */
export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    await touchPresence(userId);

    // Every project that could be mine; getTeam has the final say (people who left or were removed).
    const owned = await db.select({ id: projects.id }).from(projects).where(eq(projects.clerkUserId, userId));
    const accepted = await db
      .select({ id: projectRolesNeeded.projectId })
      .from(applications)
      .innerJoin(projectRolesNeeded, eq(applications.projectRoleNeededId, projectRolesNeeded.id))
      .where(and(eq(applications.clerkUserId, userId), eq(applications.status, "accepted")));
    const memberOf = await db.select({ id: projectMembers.projectId }).from(projectMembers).where(eq(projectMembers.clerkUserId, userId));
    const ids = [...new Set([...owned, ...accepted, ...memberOf].map((row) => row.id))];
    if (ids.length === 0) return Response.json([]);

    const settings = await db.select().from(chatSettings).where(inArray(chatSettings.projectId, ids));
    const preferences = await db
      .select()
      .from(chatPreferences)
      .where(and(eq(chatPreferences.clerkUserId, userId), inArray(chatPreferences.projectId, ids)));
    const me = await db.select({ name: profiles.fullName }).from(profiles).where(eq(profiles.clerkUserId, userId)).then((rows) => rows[0]);

    const chats = await Promise.all(
      ids.map(async (id): Promise<ChatSummary | null> => {
        const result = await getTeam(id);
        const mine = result?.team.find((entry) => entry.userId === userId);
        if (!result || !mine) return null;
        return {
          id,
          name: settings.find((row) => row.projectId === id)?.chatName ?? result.project.name,
          projectName: result.project.name,
          memberCount: result.team.length,
          unread: await hasUnread(id, userId, me?.name ?? "", preferences.find((row) => row.projectId === id)),
          access: mine.access,
        };
      }),
    );

    return Response.json(chats.filter((chat) => chat !== null));
  } catch (error) {
    console.error("Error fetching conversations:", error);
    return new Response("Internal server error", { status: 500 });
  }
}
