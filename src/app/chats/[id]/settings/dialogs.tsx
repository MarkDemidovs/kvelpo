'use client';

import { useState } from 'react';
import { formatDate, shortName, type ChatDetails, type TeamMember } from '~/lib/chat-settings';
import { Dialog, api, dangerButton, errorText, secondaryButton } from './ui';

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
      <h2 className="h3">Remove {member.name}?</h2>
      <p className="small mt-1">{member.role}, joined {formatDate(member.joinedAt)}</p>
      <p className="lead mt-4">
        {firstName} won’t see new messages in this chat. Messages they already sent stay visible to the team.
      </p>
      <label className="mt-4 flex cursor-pointer gap-3.5 rounded-lg bg-dark-tertiary p-4">
        <input
          type="checkbox"
          checked={alsoProject}
          onChange={(event) => setAlsoProject(event.target.checked)}
          className="h-[26px] w-[26px] shrink-0 accent-blue"
        />
        <span>
          <span className="block font-[650]">Also remove from the project</span>
          <span className="block text-xs text-fg-secondary">
            {member.spotFilled
              ? `Frees up the ${member.spotFilled} spot on ${details.projectName} again.`
              : `Takes them off the ${details.projectName} team.`}
          </span>
        </span>
      </label>
      {error ? <p className="alert mt-4">{error}</p> : null}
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
      <h2 className="h3 break-words">Delete {details.projectName} for good?</h2>
      <p className="lead mt-2">This can&apos;t be undone. Deleting the project also deletes its team chat.</p>
      <ul className="mt-4 list-disc space-y-1.5 pl-5 text-fg-secondary">
        <li>The project page disappears from Explore and search</li>
        <li>
          The chat and all its messages are deleted for {count === 1 ? 'you' : `all ${count} members`}
        </li>
        <li>Pending invites and join requests are cancelled</li>
        <li>Members get a notification that the project was closed</li>
      </ul>
      <label className="mt-5 block">
        Type <strong>{word}</strong> to confirm
        <input
          type="text"
          autoComplete="off"
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          className="field mt-2"
        />
      </label>
      {error ? <p className="alert mt-4">{error}</p> : null}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <button
          type="button"
          disabled={busy}
          onClick={() => void run(() => api(`/api/projects/${details.projectId}`, 'PATCH', { isDraft: true }), onArchived)}
          className="link order-last sm:order-first sm:mr-auto"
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
