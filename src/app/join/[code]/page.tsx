'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/nextjs';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import SignInRequired from '~/app/_components/SignInRequired';
import LaneHero, { type HeroLane } from '~/app/_components/LaneHero';
import { api, errorText } from '~/app/chats/[id]/settings/ui';
import StripeButton, { stripeFilled } from '~/app/_components/StripeButton';
import { laneCss, lanesFor } from '~/lib/cover';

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
  /** Your stripe starts filling on the click, and empties again if joining fails. */
  const [filled, setFilled] = useState(false);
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
    setFilled(true);
    setError(null);
    const full = stripeFilled();
    try {
      const result = await api<{ status: 'joined' | 'requested'; projectId: number }>(url, 'POST');
      await full;
      if (result.status === 'joined') {
        router.push(`/chats?chat=${result.projectId}`);
        return;
      }
      setInvite((current) => (current ? { ...current, requested: true } : current));
    } catch (err) {
      setFilled(false);
      setError(errorText(err));
    }
    setBusy(false);
  };

  if (!invite) {
    return (
      <main className="wrap pb-28 pt-11" aria-busy={!error}>
        {error ? (
          <>
            <h1 className="h1 max-w-[900px]">This link doesn&apos;t work.</h1>
            <p className="lead-lg mb-7 mt-5 max-w-[560px]">{error}</p>
            <Link href="/explore" className="btn btn-blue">Explore projects</Link>
          </>
        ) : (
          <div className="h-[420px] animate-pulse rounded-xl bg-dark-tertiary" />
        )}
      </main>
    );
  }

  const joined = invite.member || invite.requested || filled;
  const lanes = lanesFor('Navy', invite.memberCount, invite.member ? 0 : 1, () => invite.requested || filled).map(
    (lane, index): HeroLane => ({ ...lane, text: index === 0 ? invite.projectName : index < invite.memberCount ? 'Team member' : joined ? 'You' : '+ You' }),
  );

  return (
    <main>
      <section data-nav="white" className="relative overflow-hidden bg-navy text-white" style={{ ['--focus' as string]: '#FFC83D' }}>
        <div className="wrap relative z-10 min-h-[470px] !pt-[30px]">
          <h1 className="h-hero max-w-[780px] [overflow-wrap:anywhere]">{invite.member ? `You're already in ${invite.projectName}.` : 'There is a line for you.'}</h1>
          <p className="mb-[26px] mt-5 max-w-[580px] text-[21px] leading-[1.45]">
            {invite.member
              ? 'Your team chat is one click away.'
              : `You're invited to ${invite.projectName}. ${invite.memberCount === 1 ? '1 person is' : `${invite.memberCount} people are`} already in. The team will see your name and public profile.`}
          </p>
          {error ? <p role="alert" className="alert mb-4 max-w-[580px]">{error}</p> : null}
          <div aria-live="polite" className="flex flex-wrap items-center gap-x-3.5 gap-y-3">
            {invite.member ? (
              <Link href={`/chats?chat=${invite.projectId}`} className="btn btn-white btn-lg">Open chat</Link>
            ) : invite.requested ? (
              <p className="enter text-[22px] font-[650]">You asked to join. The answer comes to your inbox.</p>
            ) : (
              <>
                <StripeButton filled={filled} color={laneCss(lanes[lanes.length - 1]!.color, 'Navy')} onClick={() => void join()} disabled={busy} className="btn-white btn-lg">{invite.needsApproval ? 'Ask to join' : 'Join the team'}</StripeButton>
                <Link href={`/projects/${invite.projectId}`} className="btn btn-glass btn-lg">Look at the project</Link>
              </>
            )}
          </div>
        </div>
        <div className="h-[350px] max-md:hidden" />
        <LaneHero route="hero" lanes={lanes} background="Navy" label={`The ${invite.projectName} team as stripes`} />
      </section>
    </main>
  );
}
