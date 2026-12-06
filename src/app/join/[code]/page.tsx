'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/nextjs';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import SignInRequired from '~/app/_components/SignInRequired';
import { initialsOf } from '~/lib/chat-settings';
import { api, errorText, primaryButton, secondaryButton } from '~/app/chats/[id]/settings/ui';

interface Invite {
  projectId: number;
  projectName: string;
  chatName: string;
  memberCount: number;
  needsApproval: boolean;
  member: boolean;
  requested: boolean;
}

export default function JoinPage() {
  const { isLoaded, isSignedIn } = useAuth();
  const router = useRouter();
  const { code } = useParams<{ code: string }>();
  const [invite, setInvite] = useState<Invite | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const url = `/api/join/${encodeURIComponent(code)}`;

  useEffect(() => {
    if (!isSignedIn) return;
    api<Invite>(url)
      .then(setInvite)
      .catch((err) => setError(errorText(err)));
  }, [isSignedIn, url]);

  if (isLoaded && !isSignedIn) {
    return <SignInRequired title="Sign in to join the team" message="You need a kvelpo account to use an invite link." />;
  }

  const join = async () => {
    setBusy(true);
    setError(null);
    try {
      const result = await api<{ status: 'joined' | 'requested'; projectId: number }>(url, 'POST');
      if (result.status === 'joined') {
        router.push(`/chats?chat=${result.projectId}`);
        return;
      }
      setInvite((current) => (current ? { ...current, requested: true } : current));
    } catch (err) {
      setError(errorText(err));
    }
    setBusy(false);
  };

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 py-16 text-center">
      {invite ? (
        <div className="w-full rounded-[20px] border border-dark-subtle p-8">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--btn-primary-bg)] text-xl font-semibold text-[var(--btn-primary-fg)]">
            {initialsOf(invite.chatName)}
          </span>
          <h1 className="mt-4 break-words text-2xl font-bold tracking-tight text-fg">{invite.chatName}</h1>
          <p className="mt-2 text-sm text-fg-secondary">
            Team chat for {invite.projectName} · {invite.memberCount} member{invite.memberCount === 1 ? '' : 's'}
          </p>
          <div className="mt-6">
            {invite.member ? (
              <Link href={`/chats?chat=${invite.projectId}`} className={primaryButton}>
                Open the chat
              </Link>
            ) : invite.requested ? (
              <p className="text-sm text-fg">Request sent. You’ll get a notification when it’s approved.</p>
            ) : (
              <>
                <button type="button" onClick={() => void join()} disabled={busy} className={primaryButton}>
                  {busy ? 'Working...' : invite.needsApproval ? 'Ask to join' : 'Join the team'}
                </button>
                <p className="mt-3 text-xs leading-relaxed text-dark-muted">
                  The team will see your name and public profile.
                </p>
              </>
            )}
          </div>
          {error ? <p className="mt-4 text-sm text-danger">{error}</p> : null}
        </div>
      ) : error ? (
        <>
          <p className="text-[15px] text-fg-secondary">{error}</p>
          <Link href="/" className={`${secondaryButton} mt-4`}>
            Explore projects
          </Link>
        </>
      ) : (
        <div className="h-48 w-full animate-pulse rounded-[20px] bg-dark-tertiary" />
      )}
    </main>
  );
}
