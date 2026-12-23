'use client';

import { useEffect, useState } from 'react';
import { ACCESS_LABEL, canManage, formatDate, type ChatDetails, type PendingInvite, type TeamMember } from '~/lib/chat-settings';
import { Dialog, PersonStripe, api, errorText, primaryButton, secondaryButton } from './ui';

export interface MemberActions {
  message: (member: TeamMember) => void;
  view: (member: TeamMember) => void;
  setAccess: (member: TeamMember, access: 'admin' | 'member') => void;
  remove: (member: TeamMember) => void;
}

function PendingRow({ invite, projectId, onChanged, onError }: { invite: PendingInvite; projectId: number; onChanged: () => void; onError: (text: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [resent, setResent] = useState(false);
  const request = invite.kind === 'request';

  const act = async (method: 'PATCH' | 'DELETE', action?: 'resend' | 'approve') => {
    setBusy(true);
    try {
      await api(`/api/chats/${projectId}/invites/${invite.id}`, method, action ? { action } : undefined);
      if (action === 'resend') setResent(true);
      onChanged();
    } catch (err) {
      onError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className="row flex flex-wrap items-center gap-5">
      <span aria-hidden="true" className="block h-[30px] w-14 shrink-0 border-2 border-fg max-md:w-8" />
      <span className="min-w-0 flex-1">
        <strong className="block text-[20px] [overflow-wrap:anywhere]">{invite.name}</strong>
        <span className="block text-xs text-dark-muted">
          {request ? 'Asked to join' : 'Invited'} {formatDate(invite.sentAt)}
          {invite.roleTitle ? `, for ${invite.roleTitle}` : ''}
        </span>
      </span>
      <span className="flex gap-2">
        {request ? (
          <>
            <button type="button" disabled={busy} onClick={() => void act('PATCH', 'approve')} className={primaryButton}>
              Approve
            </button>
            <button type="button" disabled={busy} onClick={() => void act('DELETE')} className={secondaryButton}>
              Decline
            </button>
          </>
        ) : (
          <>
            <button type="button" disabled={busy || resent} onClick={() => void act('PATCH', 'resend')} className={secondaryButton}>
              {resent ? 'Sent' : 'Resend'}
            </button>
            <button type="button" disabled={busy} onClick={() => void act('DELETE')} className="link link-quiet">
              Cancel invite
            </button>
          </>
        )}
      </span>
    </li>
  );
}

interface Person {
  userId: string;
  name: string;
  skills: string[];
}

function InviteDialog({ details, onClose, onChanged }: { details: ChatDetails; onClose: () => void; onChanged: () => void }) {
  const [query, setQuery] = useState('');
  const [people, setPeople] = useState<Person[]>([]);
  const [searched, setSearched] = useState('');
  const [roleId, setRoleId] = useState('');
  const [invited, setInvited] = useState<string[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const term = query.trim();
    if (term.length < 2) {
      setPeople([]);
      setSearched('');
      return;
    }
    let stale = false;
    const timer = setTimeout(() => {
      api<Person[]>(`/api/chats/${details.projectId}/invites?q=${encodeURIComponent(term)}`)
        .then((found) => {
          if (stale) return;
          setPeople(found);
          setSearched(term);
        })
        .catch((err) => !stale && setError(errorText(err)));
    }, 300);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [query, details.projectId]);

  const invite = async (person: Person) => {
    setBusy(person.userId);
    setError(null);
    try {
      await api(`/api/chats/${details.projectId}/invites`, 'POST', { userId: person.userId, roleId: roleId ? Number(roleId) : null });
      setInvited((prev) => [...prev, person.userId]);
      onChanged();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(null);
    }
  };

  const pendingIds = new Set(details.pending.map((entry) => entry.userId));

  return (
    <Dialog label="Invite people" onClose={onClose}>
      <h2 className="h3">Invite people</h2>
      <p className="lead mt-2">Find someone on Kvelpo by name. They accept or decline in their inbox.</p>
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search by name"
        aria-label="Search people by name"
        className="field mt-4"
      />
      {details.openRoles.length > 0 ? (
        <label className="mt-4 block font-[650]">
          Role they would fill
          <select value={roleId} onChange={(event) => setRoleId(event.target.value)} className="field mt-2">
            <option value="">No particular role</option>
            {details.openRoles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.title}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      {error ? <p className="alert mt-3">{error}</p> : null}
      <ul className="mt-3 divide-y divide-dark-subtle">
        {people.map((person) => {
          const done = invited.includes(person.userId) || pendingIds.has(person.userId);
          return (
            <li key={person.userId} className="flex items-center gap-3 py-3">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[18px] font-[650]">{person.name}</span>
                <span className="block truncate text-xs text-dark-muted">{person.skills.join(', ')}</span>
              </span>
              <button type="button" disabled={done || busy !== null} onClick={() => void invite(person)} className={secondaryButton}>
                {done ? 'Invited' : 'Invite'}
              </button>
            </li>
          );
        })}
      </ul>
      {searched && people.length === 0 ? <p className="py-2 text-sm text-fg-secondary">Nobody called “{searched}” to invite.</p> : null}
      <div className="mt-4 flex justify-end">
        <button type="button" onClick={onClose} className={primaryButton}>
          Done
        </button>
      </div>
    </Dialog>
  );
}

export default function MembersSection({
  details,
  actions,
  leaving,
  onUndo,
  onChanged,
  onError,
}: {
  details: ChatDetails;
  actions: MemberActions;
  /** Removed a moment ago; Undo still works until `final`. */
  leaving: { member: TeamMember; final?: boolean } | null;
  onUndo: () => void;
  onChanged: () => void;
  onError: (text: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [inviting, setInviting] = useState(false);
  const manager = canManage(details.access);
  const term = query.trim().toLowerCase();
  const members = details.members.filter((member) => !term || `${member.name} ${member.role}`.toLowerCase().includes(term));

  const count = details.members.filter((member) => member.userId !== leaving?.member.userId).length;

  return (
    <section aria-labelledby="sec-members" className="mt-[72px]">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <h2 id="sec-members" className="h2-sm">{count} {count === 1 ? 'person' : 'people'}</h2>
        {manager ? <button type="button" onClick={() => setInviting(true)} className={primaryButton}>Invite people</button> : null}
      </div>
      {details.members.length > 8 ? (
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name or role" aria-label="Search people" className="field mt-5" />
      ) : null}

      <ul className="mt-3">
        {members.map((member) => (
          <li key={member.userId}>
            <div className="fold" data-open={member.userId !== leaving?.member.userId}>
              <div>
                <div className="row flex flex-wrap items-center gap-x-5 gap-y-3 !py-[18px]">
                  <PersonStripe index={details.members.indexOf(member)} />
                  <span className="min-w-0 flex-[1_1_220px]">
                    <button type="button" onClick={() => actions.view(member)} className="block text-left text-[20px] font-bold leading-tight [overflow-wrap:anywhere] hover:underline">
                      {member.name}{member.isYou ? ' (you)' : ''}
                    </button>
                    <span className="mt-0.5 block text-[17px] text-fg-secondary">{member.role}{member.online && !member.isYou ? ', online now' : ''}</span>
                  </span>
                  {manager && member.access !== 'owner' && !member.isYou ? (
                    <span className="flex items-center gap-5">
                      <select aria-label={`Access for ${member.name}`} value={member.access} onChange={(event) => actions.setAccess(member, event.target.value === 'admin' ? 'admin' : 'member')} className="field !h-[50px] !w-[146px]">
                        <option value="admin">Admin</option>
                        <option value="member">Member</option>
                      </select>
                      <button type="button" onClick={() => actions.remove(member)} aria-label={`Remove ${member.name}`} className="link !text-fg-secondary">Remove</button>
                    </span>
                  ) : (
                    <strong>{ACCESS_LABEL[member.access]}</strong>
                  )}
                </div>
              </div>
            </div>
            <div className="fold" data-open={member.userId === leaving?.member.userId && !leaving.final}>
              <div role="status">
                {member.userId === leaving?.member.userId ? (
                  <p className="row flex flex-wrap items-center justify-between gap-x-5 !py-3">
                    <span className="[overflow-wrap:anywhere]">{member.name} is being removed from the chat.</span>
                    <button type="button" onClick={onUndo} className="link">Undo</button>
                  </p>
                ) : null}
              </div>
            </div>
          </li>
        ))}
      </ul>
      {members.length === 0 ? <p className="lead py-4">Nobody matches &quot;{query}&quot;.</p> : null}

      {details.pending.length > 0 ? (
        <>
          <h3 className="h4 mt-10">Waiting for an answer</h3>
          <ul className="mt-1">
            {details.pending.map((invite) => (
              <PendingRow key={invite.id} invite={invite} projectId={details.projectId} onChanged={onChanged} onError={onError} />
            ))}
          </ul>
        </>
      ) : null}

      {inviting ? <InviteDialog details={details} onClose={() => setInviting(false)} onChanged={onChanged} /> : null}
    </section>
  );
}
