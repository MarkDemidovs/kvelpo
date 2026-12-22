import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "~/server/db";
import { supportMessages } from "~/server/db/schema";
import { getAdminUserId } from "~/server/admin";
import { isSupportTopic, SUPPORT_EMAILS, SUPPORT_TOPICS } from "~/lib/support";
import StatusButton from "../StatusButton";

export const metadata: Metadata = {
  title: "Support inbox",
  robots: { index: false, follow: false },
};

// Always read fresh data; this page is only for the admins.
export const dynamic = "force-dynamic";

type SupportMessage = typeof supportMessages.$inferSelect;

const formatDate = (date: Date) =>
  date.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Riga" });

/** Opens a reply to the customer with the other team members CC'd. */
function replyHref(msg: SupportMessage, adminEmails: readonly string[]): string {
  const topic = isSupportTopic(msg.topic) ? SUPPORT_TOPICS[msg.topic] : msg.topic;
  const quoted = msg.message.split("\n").map((line) => `> ${line}`).join("\n");
  const params = new URLSearchParams({
    cc: adminEmails.join(","),
    subject: `Re: ${topic} (kvelpo support)`,
    body: `Hi${msg.name ? ` ${msg.name}` : ""},\n\n\n\nOn ${formatDate(msg.createdAt)} you wrote:\n${quoted}`,
  });
  // URLSearchParams encodes spaces as "+", which mail apps show literally.
  return `mailto:${encodeURIComponent(msg.email)}?${params.toString().replace(/\+/g, "%20")}`;
}

export default async function AdminSupportPage() {
  if (!(await getAdminUserId())) {
    notFound();
  }

  const [openMessages, resolvedMessages] = await Promise.all([
    db.select().from(supportMessages).where(eq(supportMessages.status, "open")).orderBy(desc(supportMessages.createdAt)),
    db
      .select()
      .from(supportMessages)
      .where(eq(supportMessages.status, "resolved"))
      .orderBy(desc(supportMessages.resolvedAt))
      .limit(50),
  ]);

  const renderMessage = (msg: SupportMessage) => (
    <li key={msg.id} className="row !py-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge">
              {isSupportTopic(msg.topic) ? SUPPORT_TOPICS[msg.topic] : msg.topic}
            </span>
            <span className="text-xs text-dark-muted">{formatDate(msg.createdAt)}</span>
          </div>
          <p className="text-sm text-fg">
            <span className="font-semibold">{msg.name ?? "No name given"}</span>{" "}
            <a href={`mailto:${msg.email}`} className="text-fg-secondary hover:text-accent-blue">
              &lt;{msg.email}&gt;
            </a>
            {msg.clerkUserId ? (
              <>
                {", "}
                <Link href={`/profile/${encodeURIComponent(msg.clerkUserId)}`} target="_blank" className="text-xs text-dark-muted hover:text-accent-blue">
                  kvelpo profile
                </Link>
              </>
            ) : (
              <span className="text-xs text-dark-muted">, not signed in</span>
            )}
          </p>
          <p className="whitespace-pre-line break-words text-sm leading-relaxed text-fg-secondary">{msg.message}</p>
          {msg.resolvedAt ? <p className="text-xs text-dark-muted">Resolved {formatDate(msg.resolvedAt)}</p> : null}
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2">
          <a href={replyHref(msg, SUPPORT_EMAILS)} className="btn btn-soft">
            Reply by email
          </a>
          <StatusButton endpoint={`/api/admin/support/${msg.id}`} status={msg.status === "resolved" ? "resolved" : "open"} />
        </div>
      </div>
    </li>
  );

  return (
    <main className="wrap wrap-narrow pb-28 pt-11">
      <h1 className="h1">Support inbox</h1>
      <p className="lead mt-3.5 max-w-[68ch]">
        Messages from the contact form. &quot;Reply by email&quot; opens a reply to the customer with both of you CC&apos;d; mark
        the message resolved once it&apos;s handled.
      </p>

      <section className="mt-14">
        <h2 className="h2-sm">Open ({openMessages.length})</h2>
        {openMessages.length === 0 ? (
          <p className="lead mt-3">Inbox zero.</p>
        ) : (
          <ul className="mt-2">{openMessages.map(renderMessage)}</ul>
        )}
      </section>

      {resolvedMessages.length > 0 ? (
        <section className="mt-[72px]">
          <h2 className="h2-sm">Recently resolved</h2>
          <ul className="mt-2">{resolvedMessages.map(renderMessage)}</ul>
        </section>
      ) : null}
    </main>
  );
}
