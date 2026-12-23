'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '@clerk/nextjs';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import ChipGroup from '~/app/_components/ChipGroup';
import SignInRequired from '~/app/_components/SignInRequired';
import SwapLabel from '~/app/_components/SwapLabel';
import { CHAT_DESCRIPTION_MAX, CHAT_NAME_MAX, canManage, type ChatDetails, type NotifyFor, type TeamMember } from '~/lib/chat-settings';
import MembersSection, { type MemberActions } from './Members';
import MemberPanel from './MemberPanel';
import { DeleteProjectDialog, RemoveMemberDialog } from './dialogs';
import { ConfirmDialog, Switch, api, errorText } from './ui';

/** How long Undo stays after removing someone. Only then are they really removed. */
const UNDO_MS = 6000;

interface Leaving {
  member: TeamMember;
  alsoProject: boolean;
  /** Undo is over: the server has been asked. */
  final?: boolean;
}

type Confirm = { kind: 'owner'; member: TeamMember } | { kind: 'leave' } | { kind: 'clear' } | { kind: 'reset' };

const removeUrl = (id: number, { member, alsoProject }: Leaving) => `/api/chats/${id}/members/${encodeURIComponent(member.userId)}${alsoProject ? '?project=1' : ''}`;

function SettingsContent() {
  const { isLoaded, isSignedIn } = useAuth();
  const router = useRouter();
  const id = Number(useParams<{ id: string }>().id);
  const openMemberId = useSearchParams().get('member');
  const base = `/chats/${id}/settings`;

  const [details, setDetails] = useState<ChatDetails | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ text: string; error: boolean } | null>(null);
  // Null means "unchanged", so a refresh never overwrites what is being typed.
  const [draftName, setDraftName] = useState<string | null>(null);
  const [draftDescription, setDraftDescription] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [removing, setRemoving] = useState<TeamMember | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setDetails(await api<ChatDetails>(`/api/chats/${id}`));
      setLoadError(null);
    } catch (err) {
      setLoadError(errorText(err));
    }
  }, [id]);

  useEffect(() => {
    if (!isSignedIn) return;
    void reload();
    // Keeps the online dots and pending requests current.
    const interval = setInterval(() => void reload(), 30_000);
    return () => clearInterval(interval);
  }, [isSignedIn, reload]);

  const refreshAll = useCallback(() => void reload(), [reload]);

  const showError = useCallback((text: string) => setNotice({ text, error: true }), []);

  // Someone who was just removed. The server only hears about it once Undo is over,
  // or when this page is left.
  const [leaving, setLeaving] = useState<Leaving | null>(null);
  const waiting = useRef<{ item: Leaving; timer: ReturnType<typeof setTimeout> } | null>(null);

  const removeForGood = useCallback(async () => {
    if (!waiting.current) return;
    const { item, timer } = waiting.current;
    clearTimeout(timer);
    waiting.current = null;
    setLeaving((current) => (current === item ? { ...item, final: true } : current));
    try {
      await api(removeUrl(id, item), 'DELETE');
      await reload();
    } catch (err) {
      showError(errorText(err));
    }
    setLeaving((current) => (current?.member.userId === item.member.userId ? null : current));
  }, [id, reload, showError]);

  const removeSoon = (member: TeamMember, alsoProject: boolean) => {
    void removeForGood(); // someone else may still be waiting
    const item = { member, alsoProject };
    waiting.current = { item, timer: setTimeout(() => void removeForGood(), UNDO_MS) };
    setLeaving(item);
  };

  const undoRemove = () => {
    if (!waiting.current) return;
    clearTimeout(waiting.current.timer);
    waiting.current = null;
    setLeaving(null);
  };

  useEffect(() => {
    const flush = () => {
      if (!waiting.current) return;
      const { item, timer } = waiting.current;
      clearTimeout(timer);
      waiting.current = null;
      void fetch(removeUrl(id, item), { method: 'DELETE', keepalive: true });
    };
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [id]);

  if (isLoaded && !isSignedIn) {
    return <SignInRequired title="Sign in to see your messages" message="Every project you own or join gets a team chat here." />;
  }

  const manager = details ? canManage(details.access) : false;
  const name = draftName ?? details?.name ?? '';
  const description = draftDescription ?? details?.description ?? '';
  const nameChanged = details !== null && name.trim() !== details.name;
  const descriptionChanged = details !== null && description.trim() !== details.description;
  const dirty = nameChanged || descriptionChanged;
  const canSave = manager && dirty && name.trim().length > 0 && !(nameChanged && name.trim().length > CHAT_NAME_MAX) && !saving;
  const openMember = details?.members.find((member) => member.userId === openMemberId) ?? null;

  const edit = (setter: (value: string) => void) => (value: string) => {
    setter(value);
    setSaved(false);
  };

  const forgetDrafts = () => {
    setDraftName(null);
    setDraftDescription(null);
    setSaved(false);
  };

  const save = async () => {
    if (!details || !canSave) return;
    setSaving(true);
    setNotice(null);
    const next = { name: name.trim(), description: description.trim() };
    try {
      await api(`/api/chats/${id}`, 'PATCH', {
        ...(nameChanged ? { name: next.name } : {}),
        ...(descriptionChanged ? { description: next.description } : {}),
      });
      setDetails({ ...details, ...next });
      forgetDrafts();
      setSaved(true);
    } catch (err) {
      showError(errorText(err));
    } finally {
      setSaving(false);
    }
  };

  /** Applies a switch or select at once, and puts it back if saving fails. */
  const update = async (path: string, changes: Partial<ChatDetails>) => {
    if (!details) return;
    const before = details;
    setDetails({ ...details, ...changes });
    try {
      await api(`/api/chats/${id}${path}`, 'PATCH', changes);
    } catch (err) {
      setDetails(before);
      showError(errorText(err));
    }
  };

  const actions: MemberActions = {
    message: (member) => {
      api<{ id: number }>('/api/dm', 'POST', { userId: member.userId })
        .then((thread) => router.push(`/chats?dm=${thread.id}`))
        .catch((err) => {
          router.replace(base, { scroll: false });
          showError(errorText(err));
        });
    },
    view: (member) => router.push(`${base}?member=${encodeURIComponent(member.userId)}`, { scroll: false }),
    setAccess: (member, access) => {
      api(`/api/chats/${id}/members/${encodeURIComponent(member.userId)}`, 'PATCH', { access })
        .then(reload)
        .catch((err) => showError(errorText(err)));
    },
    remove: (member) => setRemoving(member),
  };

  const ask = (next: Confirm) => {
    setConfirmError(null);
    setConfirm(next);
  };

  const runConfirm = async () => {
    if (!confirm) return;
    setConfirmBusy(true);
    setConfirmError(null);
    try {
      if (confirm.kind === 'owner') {
        await api(`/api/chats/${id}/members/${encodeURIComponent(confirm.member.userId)}`, 'PATCH', { access: 'owner' });
        router.replace(base, { scroll: false });
        refreshAll();
      } else if (confirm.kind === 'leave') {
        await api(`/api/chats/${id}/leave`, 'POST');
        router.push('/chats');
      } else if (confirm.kind === 'clear') {
        await api(`/api/chats/${id}/messages`, 'DELETE');
        setNotice({ text: 'Chat history cleared.', error: false });
      } else {
        const { inviteCode } = await api<{ inviteCode: string }>(`/api/chats/${id}/invite-link`, 'POST');
        setDetails((current) => (current ? { ...current, inviteCode } : current));
      }
      setConfirm(null);
    } catch (err) {
      setConfirmError(errorText(err));
    } finally {
      setConfirmBusy(false);
    }
  };

  const confirmText = confirm
    ? {
        owner: {
          title: confirm.kind === 'owner' ? `Make ${confirm.member.name} the owner?` : '',
          text: 'They take over the project, its applications and its settings. You stay on as an admin, and only they can hand it back.',
          action: 'Make owner',
        },
        leave: {
          title: 'Leave this chat?',
          text: 'You stop seeing its messages. Your spot on the project stays filled. An admin can invite you back.',
          action: 'Leave chat',
        },
        clear: {
          title: 'Clear chat history?',
          text: 'Every message is deleted for everyone. Members stay in the chat. This can’t be undone.',
          action: 'Clear history',
        },
        reset: { title: 'Reset the invite link?', text: 'The current link stops working straight away.', action: 'Reset link' },
      }[confirm.kind]
    : null;

  const inviteUrl = details?.inviteCode && typeof window !== 'undefined' ? `${window.location.host}/join/${details.inviteCode}` : '';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.protocol}//${inviteUrl}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showError('Couldn’t copy. Select the link and copy it yourself.');
    }
  };

  return (
    <main className="wrap wrap-narrow pb-28 pt-6">
      <Link href={`/chats?chat=${id}`} className="link">Back to chat</Link>
      <h1 className="h1 mt-1.5">{details ? `${details.name} chat` : 'Chat settings'}</h1>
      {notice ? <p role="status" className={notice.error ? 'alert mt-6' : 'mt-6 rounded-lg bg-dark-tertiary px-[18px] py-3.5 font-semibold'}>{notice.text}</p> : null}

      {!details ? (
        loadError ? (
          <>
            <p className="lead-lg mb-7 mt-5">{loadError}</p>
            <Link href="/chats" className="btn btn-blue">All chats</Link>
          </>
        ) : (
          <div className="mt-9 h-[420px] animate-pulse rounded-xl bg-dark-tertiary" aria-busy="true" />
        )
      ) : (
        <>
          <section aria-label="Name and description" className="mt-9">
            <label htmlFor="chat-name" className="field-label">Chat name</label>
            <input id="chat-name" type="text" maxLength={CHAT_NAME_MAX} value={name} readOnly={!manager} onChange={(event) => edit(setDraftName)(event.target.value)} className="field" />
            <p className="small mb-5 mt-2">Everyone in the chat sees it. The project keeps its own name.</p>
            <label htmlFor="chat-description" className="field-label">Description, if you want one</label>
            <textarea id="chat-description" maxLength={CHAT_DESCRIPTION_MAX} value={description} readOnly={!manager} onChange={(event) => edit(setDraftDescription)(event.target.value)} className="field !min-h-[88px]" />
            {manager ? (
              <div className="mt-[22px] flex flex-wrap items-center gap-3.5">
                <button type="button" onClick={() => void save()} disabled={!canSave && !saved} className="btn btn-blue"><SwapLabel on={saved} before="Save changes" after="Saved" /></button>
                {saved ? <span role="status" className="sr-only">Saved</span> : null}
              </div>
            ) : (
              <p className="small mt-3">Only the owner and admins can change these.</p>
            )}
          </section>

          <MembersSection details={details} actions={actions} leaving={leaving} onUndo={undoRemove} onChanged={refreshAll} onError={showError} />

          {manager ? (
            <section aria-labelledby="sec-link" className="mt-[72px]">
              <h2 id="sec-link" className="h2-sm">Invite link</h2>
              <div className="mt-5 flex flex-wrap items-center gap-3.5">
                <input type="text" readOnly aria-label="Invite link" value={inviteUrl} onFocus={(event) => event.target.select()} className="field min-w-0 !w-auto flex-[1_1_300px]" />
                <button type="button" onClick={() => void copy()} className="btn btn-blue"><SwapLabel on={copied} before="Copy link" after="Copied" /></button>
                <button type="button" onClick={() => ask({ kind: 'reset' })} className="link">Make a new link</button>
              </div>
              <div className="row flex items-center justify-between gap-6">
                <span>
                  <strong id="lbl-approve" className="block text-[20px]">Approve everyone first</strong>
                  <span className="mt-[3px] block text-[17px] text-fg-secondary">Turn this off to let anyone with the link join right away.</span>
                </span>
                <Switch labelId="lbl-approve" checked={details.inviteApproval} onChange={(next) => void update('', { inviteApproval: next })} />
              </div>
            </section>
          ) : null}

          <section aria-labelledby="sec-notifications" className="mt-[72px]">
            <h2 id="sec-notifications" className="h2-sm">Notifications</h2>
            <div className="row flex items-center justify-between gap-6">
              <span>
                <strong id="lbl-mute" className="block text-[20px]">Mute this chat</strong>
                <span className="mt-[3px] block text-[17px] text-fg-secondary">Only for you. Messages still arrive.</span>
              </span>
              <Switch labelId="lbl-mute" checked={details.muted} onChange={(next) => void update('/preferences', { muted: next })} />
            </div>
            <div className="row flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
              <span>
                <strong className="block text-[20px]">Tell me about</strong>
                <span className="mt-[3px] block text-[17px] text-fg-secondary">Only for you.</span>
              </span>
              <ChipGroup label="Tell me about" options={NOTIFY_OPTIONS} value={details.notifyFor} onChange={(value) => void update('/preferences', { notifyFor: value })} />
            </div>
          </section>

          <section aria-label="Leave, clear or delete" className="mt-[72px]">
            {details.access !== 'owner' ? (
              <div className="row flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                <span className="min-w-0 flex-[1_1_300px]">
                  <strong className="block text-[20px]">Leave chat</strong>
                  <span className="mt-[3px] block text-[17px] text-fg-secondary">You stop seeing this chat. Your spot on the project stays filled.</span>
                </span>
                <button type="button" onClick={() => ask({ kind: 'leave' })} className="btn btn-soft">Leave chat</button>
              </div>
            ) : null}
            {manager ? (
              <div className="row flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                <span className="min-w-0 flex-[1_1_300px]">
                  <strong className="block text-[20px]">Clear chat history</strong>
                  <span className="mt-[3px] block text-[17px] text-fg-secondary">Deletes every message for everyone. This can&apos;t be undone.</span>
                </span>
                <button type="button" onClick={() => ask({ kind: 'clear' })} className="btn btn-soft">Clear history</button>
              </div>
            ) : null}
            {details.access === 'owner' ? (
              <div className="panel-danger mt-14">
                <h2 className="h4">Delete {details.projectName} and its chat</h2>
                <p className="mb-[22px] mt-2.5 max-w-[62ch] text-[19px]">
                  The project leaves Explore, all messages are deleted for {details.members.length === 1 ? 'you' : `all ${details.members.length} people`}, and open applications are cancelled. This can&apos;t be undone.
                </p>
                <button type="button" onClick={() => setDeleting(true)} className="btn btn-danger">Delete project</button>
              </div>
            ) : null}
          </section>
        </>
      )}

      {details && openMember ? (
        <MemberPanel
          details={details}
          member={openMember}
          actions={actions}
          onMakeOwner={(member) => ask({ kind: 'owner', member })}
          onClose={() => router.replace(base, { scroll: false })}
        />
      ) : null}
      {details && removing ? (
        <RemoveMemberDialog
          details={details}
          member={removing}
          onClose={() => setRemoving(null)}
          onRemove={(alsoProject) => {
            removeSoon(removing, alsoProject);
            setRemoving(null);
            router.replace(base, { scroll: false });
          }}
        />
      ) : null}
      {details && deleting ? (
        <DeleteProjectDialog
          details={details}
          onClose={() => setDeleting(false)}
          onDeleted={() => router.push('/chats')}
          onArchived={() => {
            setDeleting(false);
            setNotice({ text: 'Project archived as a draft. It’s hidden from Explore and the chat stays.', error: false });
          }}
        />
      ) : null}
      {confirm && confirmText ? (
        <ConfirmDialog {...confirmText} busy={confirmBusy} error={confirmError} onConfirm={() => void runConfirm()} onClose={() => setConfirm(null)} />
      ) : null}
    </main>
  );
}

const NOTIFY_OPTIONS: { value: NotifyFor; label: string }[] = [
  { value: 'all', label: 'Every message' },
  { value: 'mentions', label: 'Only @mentions' },
  { value: 'none', label: 'Nothing' },
];

export default function ChatSettingsPage() {
  return (
    <Suspense fallback={<main className="wrap pt-11 text-fg-secondary">Loading...</main>}>
      <SettingsContent />
    </Suspense>
  );
}
