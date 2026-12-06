'use client';

import { useEffect, useRef, useState } from 'react';
import { ACCESS_LABEL, canManage, formatDate, type ChatDetails, type PendingInvite, type TeamMember } from '~/lib/chat-settings';
import { Avatar, Dialog, api, cardClass, errorText, fieldClass, primaryButton, secondaryButton } from './ui';

export interface MemberActions {
  message: (member: TeamMember) => void;
  view: (member: TeamMember) => void;
  setAccess: (member: TeamMember, access: 'admin' | 'member') => void;
  remove: (member: TeamMember) => void;
}

export function AccessPill({ access }: { access: TeamMember['access'] }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${
        access === 'owner'
          ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)]'
          : access === 'admin'
            ? 'bg-accent-blue/12 text-accent-blue'
            : 'bg-dark-tertiary text-fg-secondary'
      }`}
    >
      {ACCESS_LABEL[access]}
    </span>
  );
}

function MemberMenu({ member, manager, actions }: { member: TeamMember; manager: boolean; actions: MemberActions }) {
  const [open, setOpen] = useState(false);

  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent && event.key !== 'Escape') return;
      if (event instanceof MouseEvent && ref.current?.contains(event.target as Node)) return;
      setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  const item = 'flex min-h-11 w-full items-center rounded-lg px-3 text-left text-sm hover:bg-dark-tertiary';
  const choose = (action: () => void) => () => {
    setOpen(false);
    action();
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={`More options for ${member.name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`flex h-11 w-11 items-center justify-center rounded-full hover:bg-dark-tertiary ${open ? 'bg-dark-tertiary' : ''}`}
      >
        <svg className="h-[18px] w-[18px] rotate-90 md:rotate-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="5" cy="12" r="1.8" />
          <circle cx="12" cy="12" r="1.8" />
          <circle cx="19" cy="12" r="1.8" />
        </svg>
      </button>
      {open ? (
        <div role="menu" className="absolute right-0 top-12 z-20 w-56 rounded-2xl border border-dark-subtle bg-dark-primary p-1.5 shadow-[var(--shadow-card-hover)]">
          <button type="button" role="menuitem" className={item} onClick={choose(() => actions.message(member))}>
            Send direct message
          </button>
          <button type="button" role="menuitem" className={item} onClick={choose(() => actions.view(member))}>
            View profile
          </button>
          {manager ? (
            <>
              <button
                type="button"
                role="menuitem"
                className={item}
                onClick={choose(() => actions.setAccess(member, member.access === 'admin' ? 'member' : 'admin'))}
              >
                {member.access === 'admin' ? 'Remove admin rights' : 'Make admin'}
              </button>
              <div className="my-1 border-t border-dark-subtle" />
              <button type="button" role="menuitem" className={`${item} text-danger`} onClick={choose(() => actions.remove(member))}>
                Remove from chat
              </button>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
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
    <li className="flex flex-wrap items-center gap-3 py-3">
      <Avatar name={invite.name} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{invite.name}</span>
        <span className="block text-xs text-dark-muted">
          {request ? 'Asked to join' : 'Invite pending · Sent'} {formatDate(invite.sentAt)}
          {invite.roleTitle ? ` · ${invite.roleTitle}` : ''}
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
            <button type="button" disabled={busy} onClick={() => void act('DELETE')} className="min-h-11 px-2 text-sm font-medium text-fg-secondary hover:text-danger">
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
      <h2 className="text-xl font-bold tracking-tight">Invite people</h2>
      <p className="mt-2 text-sm text-fg-secondary">Find someone on Kvelpo by name. They accept or decline in their inbox.</p>
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search by name"
        aria-label="Search people by name"
        className={`${fieldClass} mt-4`}
      />
      {details.openRoles.length > 0 ? (
        <label className="mt-3 block text-sm font-medium">
          Role they would fill
          <select value={roleId} onChange={(event) => setRoleId(event.target.value)} className={`${fieldClass} mt-1.5`}>
            <option value="">No particular role</option>
            {details.openRoles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.title}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      {error ? <p className="mt-3 rounded-xl bg-danger-bg p-3 text-sm text-danger">{error}</p> : null}
      <ul className="mt-3 divide-y divide-dark-subtle">
        {people.map((person) => {
          const done = invited.includes(person.userId) || pendingIds.has(person.userId);
          return (
            <li key={person.userId} className="flex items-center gap-3 py-3">
              <Avatar name={person.name} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{person.name}</span>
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
  onChanged,
  onError,
}: {
  details: ChatDetails;
  actions: MemberActions;
  onChanged: () => void;
  onError: (text: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [inviting, setInviting] = useState(false);
  const manager = canManage(details.access);
  const term = query.trim().toLowerCase();
  const members = details.members.filter((member) => !term || `${member.name} ${member.role}`.toLowerCase().includes(term));
  const columns = 'md:grid md:grid-cols-[minmax(0,1fr)_6rem_7rem_2.75rem] md:items-center md:gap-3';

  return (
    <section aria-labelledby="sec-members" className={cardClass}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="sec-members" className="text-lg font-semibold tracking-tight">
            Members <span className="text-dark-muted">· {details.members.length}</span>
          </h2>
          <p className="mt-1 text-sm text-fg-secondary">People join automatically when they’re accepted into the project.</p>
        </div>
        {manager ? (
          <button type="button" onClick={() => setInviting(true)} className={`${primaryButton} shrink-0`}>
            <span className="md:hidden">Invite</span>
            <span className="hidden md:inline">Invite people</span>
          </button>
        ) : null}
      </div>

      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search by name or role"
        aria-label="Search members"
        className={`${fieldClass} mt-4`}
      />

      <div role="table" aria-label="Members" className="mt-3">
        <div role="row" className={`hidden border-b border-dark-subtle pb-2 text-xs font-medium text-dark-muted ${columns}`}>
          <span role="columnheader">Member</span>
          <span role="columnheader">Access</span>
          <span role="columnheader">Joined</span>
          <span role="columnheader" className="sr-only">
            Actions
          </span>
        </div>
        {members.map((member) => (
          <div key={member.userId} role="row" className={`flex items-center gap-3 border-b border-dark-subtle py-3 last:border-b-0 ${columns}`}>
            <div role="cell" className="flex min-w-0 flex-1 items-center gap-3">
              <Avatar name={member.name} online={member.online} />
              <span className="min-w-0">
                <span className="flex items-center gap-2">
                  <button type="button" onClick={() => actions.view(member)} title="Open profile" className="truncate text-left text-sm font-semibold hover:underline">
                    {member.name}
                  </button>
                  {member.isYou ? <span className="rounded-full bg-dark-tertiary px-2 py-0.5 text-[11px] text-fg-secondary">You</span> : null}
                </span>
                <span className="block truncate text-xs text-dark-muted">
                  {member.role}
                  <span className="md:hidden"> · Joined {formatDate(member.joinedAt).replace(/ \d{4}$/, '')}</span>
                </span>
              </span>
            </div>
            <div role="cell">
              <AccessPill access={member.access} />
            </div>
            <div role="cell" className="hidden text-sm text-fg-secondary md:block">
              {formatDate(member.joinedAt)}
            </div>
            <div role="cell" className="w-11 shrink-0">
              {member.access !== 'owner' && !member.isYou ? <MemberMenu member={member} manager={manager} actions={actions} /> : null}
            </div>
          </div>
        ))}
        {members.length === 0 ? <p className="py-4 text-sm text-fg-secondary">No members match “{query}”.</p> : null}
      </div>

      {details.pending.length > 0 ? (
        <div className="mt-5 border-t border-dark-subtle pt-4">
          <h3 className="text-sm font-semibold">Pending invites and requests · {details.pending.length}</h3>
          <ul className="mt-1 divide-y divide-dark-subtle">
            {details.pending.map((invite) => (
              <PendingRow key={invite.id} invite={invite} projectId={details.projectId} onChanged={onChanged} onError={onError} />
            ))}
          </ul>
        </div>
      ) : null}

      {inviting ? <InviteDialog details={details} onClose={() => setInviting(false)} onChanged={onChanged} /> : null}
    </section>
  );
}
