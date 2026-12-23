'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/nextjs';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import SignInRequired from '~/app/_components/SignInRequired';
import { StripeStack } from '~/app/_components/Stripes';
import { useInbox, type NotificationItem } from '~/app/_components/InboxContext';
import { actionFor, answerFor, isToday, shortTime, stackFor } from '~/lib/notifications';
import { parseLanes } from '~/lib/stripes';

export default function InboxPage() {
  const { isLoaded, isSignedIn } = useAuth();
  const { notifications, unreadCount, markRead, markAllRead, refresh } = useInbox();
  const router = useRouter();
  const [invites, setInvites] = useState<{ id: number; projectId: number }[]>([]);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Which invites are still open; reloaded whenever the notifications change.
  useEffect(() => {
    if (!isSignedIn) return;
    fetch('/api/invites')
      .then((res) => (res.ok ? (res.json() as Promise<{ id: number; projectId: number }[]>) : []))
      .then(setInvites)
      .catch(() => undefined);
  }, [isSignedIn, notifications]);

  if (isLoaded && !isSignedIn) {
    return <SignInRequired title="Sign in to see your inbox" message="Applications, answers and news about your projects arrive here." />;
  }

  const answerInvite = async (notification: NotificationItem, inviteId: number, accept: boolean) => {
    setBusyId(notification.id);
    setError(null);
    try {
      const res = await fetch(`/api/invites/${inviteId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accept }),
      });
      if (!res.ok) throw new Error(((await res.json().catch(() => null)) as { error?: string } | null)?.error ?? "The invite couldn't be answered. Please try again.");
      setInvites((prev) => prev.filter((invite) => invite.id !== inviteId));
      void markRead(notification.id);
      if (accept) router.push(`/chats?chat=${notification.projectId}`);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyId(null);
    }
  };

  const row = (notification: NotificationItem) => {
    const action = actionFor(notification);
    const inviteId = notification.type === 'chat_invite' ? invites.find((invite) => invite.projectId === notification.projectId)?.id : undefined;
    const answered = answerFor(notification);
    return (
      <li key={notification.id} className={`mb-1.5 inbox-row flex flex-wrap items-center gap-x-[22px] gap-y-3 rounded-lg px-[22px] py-5 max-md:px-4 ${notification.isRead ? '' : 'bg-dark-secondary'}`}>
        <StripeStack lanes={parseLanes(stackFor(notification))} background="White" />
        <div className="min-w-0 flex-[1_1_250px]">
          <p className="text-[20px] font-[650] leading-[1.3] [overflow-wrap:anywhere]">
            {!notification.isRead ? <span className="sr-only">New: </span> : null}
            {notification.message}
          </p>
          {answered ? <p className="mt-1 text-fg-secondary">{answered}</p> : null}
        </div>
        <time dateTime={notification.createdAt} className="text-[16px] text-fg-secondary">{shortTime(notification.createdAt)}</time>
        {inviteId !== undefined ? (
          <span className="flex flex-wrap gap-2">
            <button type="button" disabled={busyId !== null} onClick={() => void answerInvite(notification, inviteId, true)} className="btn btn-blue">Join</button>
            <button type="button" disabled={busyId !== null} onClick={() => void answerInvite(notification, inviteId, false)} className="btn btn-soft">Decline</button>
          </span>
        ) : action ? (
          <Link href={action.href} onClick={() => void markRead(notification.id)} className={`btn min-w-[126px] ${action.strong ? 'btn-blue' : 'btn-soft'}`}>{action.label}</Link>
        ) : !notification.isRead ? (
          <button type="button" onClick={() => void markRead(notification.id)} className="btn btn-soft min-w-[126px]">Got it</button>
        ) : null}
      </li>
    );
  };

  const today = notifications.filter((notification) => isToday(notification.createdAt));
  const earlier = notifications.filter((notification) => !isToday(notification.createdAt));

  return (
    <main className="wrap !max-w-[1180px] pb-28 pt-11">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <h1 className="h1">Inbox</h1>
        {unreadCount > 0 ? <button type="button" onClick={() => void markAllRead()} className="link">Mark all as read</button> : notifications.length > 0 ? <p className="text-fg-secondary">All read</p> : null}
      </div>
      {error ? <p role="alert" className="alert mt-6">{error}</p> : null}
      <div className="mt-8">
        {notifications.length === 0 ? (
          <>
            <p className="lead-lg max-w-[560px]">Nothing here yet. When someone applies to your project, or answers your application, it shows up here.</p>
            <Link href="/explore" className="btn btn-blue mt-6">Explore projects</Link>
          </>
        ) : (
          <>
            {today.length > 0 ? <ul>{today.map(row)}</ul> : null}
            {earlier.length > 0 ? (
              <>
                {today.length > 0 ? <h2 className="h4 mx-[22px] mb-3 mt-10 max-md:mx-4">Earlier</h2> : null}
                <ul>{earlier.map(row)}</ul>
              </>
            ) : null}
          </>
        )}
      </div>
    </main>
  );
}
