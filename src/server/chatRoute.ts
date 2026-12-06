import "server-only";
import { auth } from "@clerk/nextjs/server";
import { getTeam } from "~/server/team";
import { canManage } from "~/lib/chat-settings";

export const fail = (status: number, error: string) => Response.json({ error }, { status });

export const readBody = async (request: Request) =>
  ((await request.json().catch(() => null)) ?? {}) as Record<string, unknown>;

/**
 * The signed-in user's place in the chat named by the `[id]` segment. Returns a
 * Response to send straight back when they may not do this.
 */
export async function chatContext(id: string, need: "member" | "manager" | "owner" = "member") {
  const { userId } = await auth();
  if (!userId) return fail(401, "Please sign in.");
  const projectId = Number(id);
  if (!Number.isInteger(projectId) || projectId <= 0) return fail(404, "Chat not found.");

  const result = await getTeam(projectId);
  const me = result?.team.find((entry) => entry.userId === userId);
  // Same answer for "missing" and "not yours" so ids can't be probed.
  if (!result || !me) return fail(404, "Chat not found.");
  if (need === "manager" && !canManage(me.access)) return fail(403, "Only the owner and admins can do that.");
  if (need === "owner" && me.access !== "owner") return fail(403, "Only the owner can do that.");

  return { userId, projectId, access: me.access, project: result.project, team: result.team };
}

/** Runs a route handler, turning unexpected errors into a 500. */
export async function guard(label: string, handler: () => Promise<Response>) {
  try {
    return await handler();
  } catch (error) {
    console.error(`${label}:`, error);
    return fail(500, "Something went wrong. Please try again.");
  }
}
