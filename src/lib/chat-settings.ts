/** Types and small helpers shared by the chat pages and the chat API. */

export const CHAT_NAME_MAX = 60;
export const CHAT_DESCRIPTION_MAX = 300;

export type Access = "owner" | "admin" | "member";
export type NotifyFor = "all" | "mentions" | "none";

export const ACCESS_LABEL: Record<Access, string> = { owner: "Owner", admin: "Admin", member: "Member" };

export const isNotifyFor = (value: unknown): value is NotifyFor => value === "all" || value === "mentions" || value === "none";

/** Owners and admins: rename, invite, remove people, clear history. */
export const canManage = (access: Access) => access === "owner" || access === "admin";

/** The word typed to confirm deleting a project: its first word without punctuation. */
export function shortName(projectName: string): string {
  const first = projectName.trim().split(/\s+/)[0] ?? "";
  return first.replace(/[^\p{L}\p{N}]/gu, "") || projectName.trim();
}

export const initialsOf = (name: string) =>
  name
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase() || "?";

export const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** True when the message has "@First" or "@Full Name" for this person. */
export function mentions(message: string, fullName: string): boolean {
  const name = fullName.trim();
  if (!name) return false;
  const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const options = [...new Set([name, name.split(/\s+/)[0]!])].map(escape).join("|");
  return new RegExp(`(^|[^\\p{L}\\p{N}])@(${options})(?![\\p{L}\\p{N}])`, "iu").test(message);
}

export interface ChatSummary {
  id: number;
  name: string;
  projectName: string;
  memberCount: number;
  unread: boolean;
  access: Access;
}

export interface TeamMember {
  userId: string;
  name: string;
  isYou: boolean;
  online: boolean;
  /** Their role on the project, e.g. "UI designer". */
  role: string;
  access: Access;
  joinedAt: string;
  howJoined: string;
  spotFilled: string | null;
  /** Null when their profile is private. */
  bio: string | null;
  skills: string[];
  onKvelpoSince: string | null;
}

export interface PendingInvite {
  id: number;
  userId: string;
  name: string;
  kind: "invite" | "request";
  roleTitle: string | null;
  sentAt: string;
}

export interface ChatDetails {
  projectId: number;
  projectName: string;
  /** What the chat is called: its own name, or the project's. */
  name: string;
  description: string;
  access: Access;
  members: TeamMember[];
  /** Empty for members who can't manage the chat. */
  pending: PendingInvite[];
  inviteCode: string | null;
  inviteApproval: boolean;
  openRoles: { id: number; title: string }[];
  muted: boolean;
  notifyFor: NotifyFor;
}
