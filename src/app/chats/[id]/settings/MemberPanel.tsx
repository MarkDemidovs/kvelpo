'use client';

import Link from 'next/link';
import { canManage, formatDate, type ChatDetails, type TeamMember } from '~/lib/chat-settings';
import { AccessPill, type MemberActions } from './Members';
import { Avatar, SidePanel, cardClass, dangerOutlineButton, fieldClass, primaryButton, secondaryButton } from './ui';

export default function MemberPanel({
  details,
  member,
  actions,
  onMakeOwner,
  onClose,
}: {
  details: ChatDetails;
  member: TeamMember;
  actions: MemberActions;
  onMakeOwner: (member: TeamMember) => void;
  onClose: () => void;
}) {
  // Nothing to manage on yourself or on the owner.
  const manageable = canManage(details.access) && member.access !== 'owner' && !member.isYou;
  const profileHref = `/profile/${encodeURIComponent(member.userId)}`;
  const facts = [
    ['Joined chat', formatDate(member.joinedAt)],
    ['How they joined', member.howJoined],
    ['Spot filled', member.spotFilled ?? 'None'],
    [
      'On Kvelpo since',
      member.onKvelpoSince ? new Date(member.onKvelpoSince).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : 'Unknown',
    ],
  ];

  return (
    <SidePanel label={member.name} title="Member" onClose={onClose}>
      <div className="flex flex-col items-center text-center">
        <Avatar name={member.name} online={member.online} size="lg" />
        <h2 className="mt-3 text-xl font-bold tracking-tight">{member.name}</h2>
        <p className="mt-1 text-sm text-fg-secondary">
          {member.role} on{' '}
          <Link href={`/projects/${details.projectId}`} className="text-accent-blue hover:underline">
            {details.projectName}
          </Link>
        </p>
        <div className="mt-3 flex items-center gap-2">
          <AccessPill access={member.access} />
          {member.online ? <span className="text-xs text-success">Online now</span> : null}
        </div>
      </div>

      <div className="mt-5 flex justify-center gap-3">
        {member.isYou ? null : (
          <button type="button" onClick={() => actions.message(member)} className={primaryButton}>
            Message
          </button>
        )}
        <Link href={profileHref} className={secondaryButton}>
          Full profile
        </Link>
      </div>

      <section aria-label="Details" className={`${cardClass} mt-6`}>
        <h3 className="text-sm font-semibold">Details</h3>
        <dl className="mt-2">
          {facts.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-2 text-sm">
              <dt className="text-dark-muted">{label}</dt>
              <dd className="text-right">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {member.bio || member.skills.length > 0 ? (
        <section aria-label="About" className={`${cardClass} mt-4`}>
          <h3 className="text-sm font-semibold">About</h3>
          {member.bio ? <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-fg-secondary">{member.bio}</p> : null}
          {member.skills.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {member.skills.map((skill) => (
                <span key={skill} className="rounded-full bg-dark-tertiary px-3 py-1 text-xs">
                  {skill}
                </span>
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

      {manageable ? (
        <section aria-label="Manage member" className={`${cardClass} mt-4`}>
          <h3 className="text-sm font-semibold">Manage member</h3>
          <p className="text-xs text-dark-muted">Only the owner and admins see this.</p>
          <label className="mt-4 block text-sm font-medium">
            Access
            <select
              value={member.access}
              onChange={(event) => actions.setAccess(member, event.target.value === 'admin' ? 'admin' : 'member')}
              className={`${fieldClass} mt-1.5`}
            >
              <option value="admin">Admin</option>
              <option value="member">Member</option>
            </select>
          </label>
          <p className="mt-2 text-xs text-fg-secondary">
            {member.access === 'admin' ? 'Admins can rename the chat, invite people and remove members.' : 'Members can chat and see who is in the project.'}
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            {details.access === 'owner' ? (
              <button type="button" onClick={() => onMakeOwner(member)} className={secondaryButton}>
                Make owner
              </button>
            ) : null}
            <button type="button" onClick={() => actions.remove(member)} className={dangerOutlineButton}>
              Remove from chat
            </button>
          </div>
        </section>
      ) : null}
    </SidePanel>
  );
}
