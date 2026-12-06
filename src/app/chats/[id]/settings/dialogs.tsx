'use client';

import { useState } from 'react';
import { formatDate, shortName, type ChatDetails, type TeamMember } from '~/lib/chat-settings';
import { Avatar, Dialog, api, dangerButton, errorText, fieldClass, secondaryButton } from './ui';

export function RemoveMemberDialog({
  details,
  member,
  onClose,
  onRemoved,
}: {
  details: ChatDetails;
  member: TeamMember;
  onClose: () => void;
  onRemoved: () => void;
}) {
  const [alsoProject, setAlsoProject] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const firstName = member.name.split(/\s+/)[0];

  const remove = async () => {
    setBusy(true);
    setError(null);
    try {
      await api(`/api/chats/${details.projectId}/members/${encodeURIComponent(member.userId)}${alsoProject ? '?project=1' : ''}`, 'DELETE');
      onRemoved();
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  return (
    <Dialog label={`Remove ${member.name}?`} onClose={() => !busy && onClose()}>
      <div className="flex items-center gap-3">
        <Avatar name={member.name} />
        <div className="min-w-0">
          <h2 className="text-lg font-bold tracking-tight">Remove {member.name}?</h2>
          <p className="text-xs text-dark-muted">
            {member.role} · Joined {formatDate(member.joinedAt)}
          </p>
        </div>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-fg-secondary">
        {firstName} won’t see new messages in this chat. Messages they already sent stay visible to the team.
      </p>
      <label className="mt-4 flex cursor-pointer gap-3 rounded-2xl border border-dark-subtle p-4">
        <input
          type="checkbox"
          checked={alsoProject}
          onChange={(event) => setAlsoProject(event.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--accent)]"
        />
        <span>
          <span className="block text-sm font-semibold">Also remove from the project</span>
          <span className="block text-xs text-fg-secondary">
            {member.spotFilled
              ? `Frees up the ${member.spotFilled} spot on ${details.projectName} again.`
              : `Takes them off the ${details.projectName} team.`}
          </span>
        </span>
      </label>
      {error ? <p className="mt-4 rounded-xl bg-danger-bg p-3 text-sm text-danger">{error}</p> : null}
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" onClick={onClose} disabled={busy} className={secondaryButton}>
          Cancel
        </button>
        <button type="button" onClick={() => void remove()} disabled={busy} className={dangerButton}>
          {busy ? 'Removing...' : alsoProject ? 'Remove from chat and project' : 'Remove from chat'}
        </button>
      </div>
    </Dialog>
  );
}

export function DeleteProjectDialog({
  details,
  onClose,
  onDeleted,
  onArchived,
}: {
  details: ChatDetails;
  onClose: () => void;
  onDeleted: () => void;
  onArchived: () => void;
}) {
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const word = shortName(details.projectName);
  const confirmed = typed.trim().toLowerCase() === word.toLowerCase();
  const count = details.members.length;

  const run = async (action: () => Promise<unknown>, done: () => void) => {
    setBusy(true);
    setError(null);
    try {
      await action();
      done();
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  return (
    <Dialog alert label={`Delete ${details.projectName}`} onClose={() => !busy && onClose()}>
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-danger-bg text-danger">
        <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" />
        </svg>
      </span>
      <h2 className="mt-4 break-words text-xl font-bold tracking-tight">Delete “{details.projectName}” for good?</h2>
      <p className="mt-2 text-sm text-fg-secondary">This can’t be undone. Deleting the project also deletes its team chat.</p>
      <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm text-fg-secondary">
        <li>The project page disappears from Explore and search</li>
        <li>
          The chat and all its messages are deleted for {count === 1 ? 'you' : `all ${count} members`}
        </li>
        <li>Pending invites and join requests are cancelled</li>
        <li>Members get a notification that the project was closed</li>
      </ul>
      <label className="mt-5 block text-sm">
        Type <strong>{word}</strong> to confirm
        <input
          type="text"
          autoComplete="off"
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          placeholder={word}
          className={`${fieldClass} mt-1.5`}
        />
      </label>
      {error ? <p className="mt-4 rounded-xl bg-danger-bg p-3 text-sm text-danger">{error}</p> : null}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          disabled={busy}
          onClick={() => void run(() => api(`/api/projects/${details.projectId}`, 'PATCH', { isDraft: true }), onArchived)}
          className="order-last min-h-11 text-sm font-medium text-accent-blue hover:underline sm:order-first sm:mr-auto"
        >
          Archive it instead
        </button>
        <button type="button" onClick={onClose} disabled={busy} className={`${secondaryButton} order-2 sm:order-none`}>
          Cancel
        </button>
        <button
          type="button"
          disabled={busy || !confirmed}
          onClick={() => void run(() => api(`/api/projects/${details.projectId}`, 'DELETE'), onDeleted)}
          className={`${dangerButton} order-1 sm:order-none`}
        >
          Delete project
        </button>
      </div>
    </Dialog>
  );
}
