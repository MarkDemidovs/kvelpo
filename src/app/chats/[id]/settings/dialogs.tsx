'use client';

import { useState } from 'react';
import HoldButton from '~/app/_components/HoldButton';
import { formatDate, type ChatDetails, type TeamMember } from '~/lib/chat-settings';
import { Dialog, api, dangerButton, errorText, secondaryButton } from './ui';

export function RemoveMemberDialog({
  details,
  member,
  onClose,
  onRemove,
}: {
  details: ChatDetails;
  member: TeamMember;
  onClose: () => void;
  onRemove: (alsoProject: boolean) => void;
}) {
  const [alsoProject, setAlsoProject] = useState(false);
  const firstName = member.name.split(/\s+/)[0];

  return (
    <Dialog label={`Remove ${member.name}?`} onClose={onClose}>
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
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" onClick={onClose} className={secondaryButton}>
          Cancel
        </button>
        <button type="button" onClick={() => onRemove(alsoProject)} className={dangerButton}>
          {alsoProject ? 'Remove from chat and project' : 'Remove from chat'}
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
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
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
      {error ? <p className="alert mt-4">{error}</p> : null}
      <HoldButton className="mt-6" busy={busy} onHeld={() => void run(() => api(`/api/projects/${details.projectId}`, 'DELETE'), onDeleted)}>Hold to delete project</HoldButton>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={() => void run(() => api(`/api/projects/${details.projectId}`, 'PATCH', { isDraft: true }), onArchived)}
          className="link mr-auto"
        >
          Archive it instead
        </button>
        <button type="button" onClick={onClose} disabled={busy} className={secondaryButton}>
          Cancel
        </button>
      </div>
    </Dialog>
  );
}
