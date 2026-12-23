import type { NotificationItem } from "~/app/_components/InboxContext";

export const isToday = (value: string) => new Date(value).toDateString() === new Date().toDateString();

/** 14:02 today, Mon this week, 12 Dec before that. */
export function shortTime(value: string) {
  const date = new Date(value);
  if (isToday(value)) return date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const days = (Date.now() - date.getTime()) / 86_400_000;
  return date.toLocaleDateString("en-GB", days < 6 ? { weekday: "short" } : { day: "numeric", month: "short" });
}

/** The bars next to a notification: someone asking, someone in, views, or a note from us. */
export function stackFor(notification: NotificationItem) {
  if (notification.type === "application") return notification.applicationStatus === "accepted" ? "B,C,-N" : "B,-N,-N";
  if (notification.type === "weekly_summary") return "B,C,Y,S";
  if (notification.type === "join_request" || notification.type === "chat_invite") return "C,-N";
  return notification.projectId ? "N,C" : "B";
}

const ANSWERED: Record<string, string> = { accepted: "Accepted", rejected: "Declined", removed: "Removed" };

export function answerFor(notification: NotificationItem): string | undefined {
  return notification.type === "application" && notification.applicationStatus ? ANSWERED[notification.applicationStatus] : undefined;
}

/** The one thing to do about a notification, if there is one. */
export function actionFor(notification: NotificationItem): { label: string; href: string; strong?: boolean } | null {
  const { type, projectId, applicationStatus } = notification;
  if (!projectId || type === "chat_invite" || type === "removed") return null;
  if (type === "application" && notification.applicationId) {
    if (applicationStatus === "pending") return { label: "Answer", href: `/projects/${projectId}?tab=applications`, strong: true };
    return applicationStatus === "accepted" ? { label: "Open chat", href: `/chats?chat=${projectId}` } : null;
  }
  if (type === "join_request") return { label: "Answer", href: `/chats/${projectId}/settings`, strong: true };
  if (type === "weekly_summary") return { label: "See views", href: `/projects/${projectId}/insights` };
  return { label: "See project", href: `/projects/${projectId}` };
}
