'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useAuth } from '@clerk/nextjs';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import SignInRequired from '~/app/_components/SignInRequired';
import { CHAT_DESCRIPTION_MAX, CHAT_NAME_MAX, canManage, initialsOf, isNotifyFor, type ChatDetails, type TeamMember } from '~/lib/chat-settings';
import { ChatList, useChatItems } from '../../ChatList';
import MembersSection, { type MemberActions } from './Members';
import MemberPanel from './MemberPanel';
import { DeleteProjectDialog, RemoveMemberDialog } from './dialogs';
import { ConfirmDialog, Switch, api, cardClass, dangerOutlineButton, errorText, fieldClass, primaryButton, secondaryButton } from './ui';

type Confirm = { kind: 'owner'; member: TeamMember } | { kind: 'leave' } | { kind: 'clear' } | { kind: 'reset' };

function SettingsContent() {
  const { isLoaded, isSignedIn } = useAuth();
  const router = useRouter();
  const id = Number(useParams<{ id: string }>().id);
  const openMemberId = useSearchParams().get('member');
  const base = `/chats/${id}/settings`;
  const { items, setItems, loading: listLoading, error: listError, reload: reloadList } = useChatItems();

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

  const refreshAll = useCallback(() => {
    void reload();
    void reloadList();
  }, [reload, reloadList]);

  const showError = useCallback((text: string) => setNotice({ text, error: true }), []);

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

  const discard = () => {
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
      // The list and heading change straight away.
      setDetails({ ...details, ...next });
      setItems((prev) => prev.map((item) => (item.key === `team-${id}` ? { ...item, name: next.name } : item)));
      discard();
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
      setTimeout(() => setCopied(false), 1500);
    } catch {
      showError('Couldn’t copy. Select the link and copy it yourself.');
    }
  };

  return (
    <main className="bg-dark-primary pt-14 text-fg">
      <div className="mx-auto flex h-[calc(100dvh-3.5rem-4.75rem-env(safe-area-inset-bottom))] max-w-[90rem] md:h-[calc(100dvh-3.5rem)]">
        <ChatList
          items={items}
          loading={listLoading}
          error={listError}
          selectedKey={`team-${id}`}
          onSelect={(item) => router.push(item.kind === 'team' ? `/chats?chat=${item.id}` : `/chats?dm=${item.id}`)}
          className="hidden md:flex"
        />

        <div className="min-w-0 flex-1 overflow-y-auto">
          {/* Phone header: back, title, Save */}
          <div className="sticky top-0 z-10 flex items-center gap-2 border-b border-dark-subtle bg-dark-primary px-2 py-2 md:hidden">
            <Link href={`/chats?chat=${id}`} aria-label="Back to chat" className="flex h-11 w-11 items-center justify-center rounded-full">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M15 6l-6 6 6 6" />
              </svg>
            </Link>
            <h1 className="flex-1 text-center text-[17px] font-semibold">Chat settings</h1>
            {manager ? (
              <button type="button" onClick={() => void save()} disabled={!canSave} className="min-h-11 min-w-16 px-2 text-sm font-semibold text-accent-blue disabled:text-dark-muted">
                {saved ? 'Saved' : 'Save'}
              </button>
            ) : (
              <span className="w-11" />
            )}
          </div>

          <div className="mx-auto max-w-3xl space-y-4 px-4 py-4 md:px-8 md:py-6">
            <div className="hidden md:block">
              <Link href={`/chats?chat=${id}`} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-fg-secondary hover:text-fg">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M15 6l-6 6 6 6" />
                </svg>
                Back to chat
              </Link>
              <h1 className="mt-1 text-2xl font-bold tracking-tight">Chat settings</h1>
              {details ? (
                <p className="mt-1 text-sm text-fg-secondary">
                  Team chat for{' '}
                  <Link href={`/projects/${id}`} className="text-accent-blue hover:underline">
                    {details.projectName}
                  </Link>
                </p>
              ) : null}
            </div>

            {notice ? (
              <p role="status" className={`rounded-xl p-3 text-sm ${notice.error ? 'bg-danger-bg text-danger' : 'bg-success-bg text-success'}`}>
                {notice.text}
              </p>
            ) : null}

            {!details ? (
              loadError ? (
                <div className={cardClass}>
                  <p className="text-sm text-fg-secondary">{loadError}</p>
                  <Link href="/chats" className={`${secondaryButton} mt-4`}>
                    Back to Messages
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="h-56 animate-pulse rounded-[20px] bg-dark-tertiary" />
                  <div className="h-72 animate-pulse rounded-[20px] bg-dark-tertiary" />
                </div>
              )
            ) : (
              <>
                <section aria-labelledby="sec-general" className={cardClass}>
                  <h2 id="sec-general" className="hidden text-lg font-semibold tracking-tight md:block">
                    General
                  </h2>
                  <div className="flex justify-center md:mt-4 md:justify-start">
                    <span className="flex h-20 w-20 items-center justify-center rounded-2xl bg-[var(--btn-primary-bg)] text-2xl font-semibold text-[var(--btn-primary-fg)]">
                      {initialsOf(name || details.name)}
                    </span>
                  </div>
                  <div className="mt-4">
                    <div className="flex justify-between gap-3 text-sm">
                      <label htmlFor="chat-name" className="font-medium">
                        Chat name
                      </label>
                      <span className={name.length > CHAT_NAME_MAX ? 'text-danger' : 'text-dark-muted'}>
                        {name.length} / {CHAT_NAME_MAX}
                      </span>
                    </div>
                    <input
                      id="chat-name"
                      type="text"
                      maxLength={CHAT_NAME_MAX}
                      value={name}
                      readOnly={!manager}
                      onChange={(event) => edit(setDraftName)(event.target.value)}
                      className={`${fieldClass} mt-1.5`}
                    />
                    <p className="mt-1.5 text-xs text-dark-muted">Everyone in the chat sees this name. It doesn’t change the project’s name.</p>
                  </div>
                  <div className="mt-4">
                    <label htmlFor="chat-description" className="text-sm font-medium">
                      Description <span className="font-normal text-dark-muted">(optional)</span>
                    </label>
                    <textarea
                      id="chat-description"
                      rows={3}
                      maxLength={CHAT_DESCRIPTION_MAX}
                      value={description}
                      readOnly={!manager}
                      onChange={(event) => edit(setDraftDescription)(event.target.value)}
                      placeholder={manager ? 'What is this chat for?' : 'No description yet.'}
                      className={`${fieldClass} mt-1.5 resize-none`}
                    />
                  </div>
                  {manager ? (
                    <div className="mt-4 hidden items-center gap-3 md:flex">
                      <button type="button" onClick={() => void save()} disabled={!canSave} className={primaryButton}>
                        {saving ? 'Saving...' : 'Save changes'}
                      </button>
                      <button type="button" onClick={discard} disabled={!dirty} className={secondaryButton}>
                        Cancel
                      </button>
                      {saved ? (
                        <span role="status" className="text-sm font-medium text-success">
                          ✓ Saved
                        </span>
                      ) : null}
                    </div>
                  ) : (
                    <p className="mt-3 text-xs text-dark-muted">Only the owner and admins can change these.</p>
                  )}
                </section>

                <MembersSection details={details} actions={actions} onChanged={refreshAll} onError={showError} />

                {manager ? (
                  <section aria-labelledby="sec-link" className={cardClass}>
                    <h2 id="sec-link" className="text-lg font-semibold tracking-tight">
                      Invite link
                    </h2>
                    <p className="mt-1 text-sm text-fg-secondary">Share it with people you want on the project.</p>
                    <div className="mt-4 flex flex-wrap gap-3">
                      <input
                        type="text"
                        readOnly
                        aria-label="Invite link"
                        value={inviteUrl}
                        onFocus={(event) => event.target.select()}
                        className={`${fieldClass} min-w-0 flex-1 basis-56`}
                      />
                      <button type="button" onClick={() => void copy()} className={primaryButton}>
                        {copied ? 'Copied' : 'Copy link'}
                      </button>
                      <button type="button" onClick={() => ask({ kind: 'reset' })} className={secondaryButton}>
                        Reset link
                      </button>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-4">
                      <span>
                        <span id="lbl-approve" className="block text-sm font-medium">
                          Approve requests before people join
                        </span>
                        <span className="block text-xs text-dark-muted">Turn off to let anyone with the link join right away.</span>
                      </span>
                      <Switch labelId="lbl-approve" checked={details.inviteApproval} onChange={(next) => void update('', { inviteApproval: next })} />
                    </div>
                  </section>
                ) : null}

                <section aria-labelledby="sec-notifications" className={cardClass}>
                  <h2 id="sec-notifications" className="text-lg font-semibold tracking-tight">
                    Notifications
                  </h2>
                  <div className="mt-3 flex items-center justify-between gap-4">
                    <span>
                      <span id="lbl-mute" className="block text-sm font-medium">
                        Mute this chat
                      </span>
                      <span className="block text-xs text-dark-muted">Only for you. Hides the unread dot; messages still arrive.</span>
                    </span>
                    <Switch labelId="lbl-mute" checked={details.muted} onChange={(next) => void update('/preferences', { muted: next })} />
                  </div>
                  <label className="mt-3 block text-sm font-medium">
                    Notify me about
                    <select
                      value={details.notifyFor}
                      onChange={(event) => isNotifyFor(event.target.value) && void update('/preferences', { notifyFor: event.target.value })}
                      className={`${fieldClass} mt-1.5`}
                    >
                      <option value="all">All new messages</option>
                      <option value="mentions">Only @mentions</option>
                      <option value="none">Nothing</option>
                    </select>
                  </label>
                  <Link href={`/projects/${id}`} className="mt-3 flex min-h-11 items-center justify-between text-sm font-medium md:hidden">
                    View project <span aria-hidden="true">›</span>
                  </Link>
                </section>

                <section aria-labelledby="sec-danger" className={cardClass}>
                  <h2 id="sec-danger" className="text-lg font-semibold tracking-tight text-danger">
                    Danger zone
                  </h2>
                  <div className="mt-2 divide-y divide-dark-subtle">
                    <DangerRow
                      title="Leave chat"
                      text={
                        details.access === 'owner'
                          ? 'You own this project. Hand ownership to another member before you leave.'
                          : 'You stop seeing this chat. Your project spot stays filled.'
                      }
                      button="Leave chat"
                      disabled={details.access === 'owner'}
                      onClick={() => ask({ kind: 'leave' })}
                    />
                    {manager ? (
                      <DangerRow
                        title="Clear chat history"
                        text="Deletes every message for everyone. Members stay in the chat. This can’t be undone."
                        button="Clear history"
                        onClick={() => ask({ kind: 'clear' })}
                      />
                    ) : null}
                    {details.access === 'owner' ? (
                      <DangerRow
                        title="Delete project and chat"
                        badge="Owner only"
                        text={`Removes ${details.projectName} from Kvelpo, deletes this chat and every message for all members.`}
                        button="Delete project"
                        onClick={() => setDeleting(true)}
                      />
                    ) : null}
                  </div>
                </section>
              </>
            )}
          </div>
        </div>
      </div>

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
          onRemoved={() => {
            setRemoving(null);
            router.replace(base, { scroll: false });
            refreshAll();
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

function DangerRow({
  title,
  badge,
  text,
  button,
  disabled,
  onClick,
}: {
  title: string;
  badge?: string;
  text: string;
  button: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
      <span>
        <span className="flex flex-wrap items-center gap-2 text-sm font-semibold">
          {title}
          {badge ? <span className="rounded-full bg-dark-tertiary px-2 py-0.5 text-[11px] font-medium text-fg-secondary">{badge}</span> : null}
        </span>
        <span className="block text-xs leading-relaxed text-fg-secondary">{text}</span>
      </span>
      <button type="button" disabled={disabled} onClick={onClick} className={dangerOutlineButton}>
        {button}
      </button>
    </div>
  );
}

export default function ChatSettingsPage() {
  return (
    <Suspense fallback={<div className="p-10 pt-24 text-center text-fg-secondary">Loading...</div>}>
      <SettingsContent />
    </Suspense>
  );
}
