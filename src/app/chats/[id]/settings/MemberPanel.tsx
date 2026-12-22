'use client';

import Link from 'next/link';
import { ACCESS_LABEL, canManage, formatDate, type ChatDetails, type TeamMember } from '~/lib/chat-settings';
import type { MemberActions } from './Members';
import { SidePanel, primaryButton, secondaryButton, stripeColor } from './ui';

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
      <div aria-hidden="true" className="h-12 w-full" style={{ background: stripeColor(details.members.findIndex((entry) => entry.userId === member.userId)) }} />
      <h2 className="h2-sm mt-5 [overflow-wrap:anywhere]">{member.name}</h2>
      <p className="lead mt-2">
        {member.role} on <Link href={`/projects/${details.projectId}`} className="link-inline">{details.projectName}</Link>. {ACCESS_LABEL[member.access]}{member.online ? ', online now' : ''}.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        {member.isYou ? null : <button type="button" onClick={() => actions.message(member)} className={primaryButton}>Message</button>}
        <Link href={profileHref} className={secondaryButton}>Full profile</Link>
      </div>

      <section aria-label="Details" className="mt-9">
        <h3 className="h4">Details</h3>
        <dl className="mt-2">
          {facts.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 border-b border-dark-subtle py-3">
              <dt className="text-fg-secondary">{label}</dt>
              <dd className="text-right">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {member.bio || member.skills.length > 0 ? (
        <section aria-label="About" className="mt-9">
          <h3 className="h4">About</h3>
          {member.bio ? <p className="mt-2 whitespace-pre-line break-words">{member.bio}</p> : null}
          {member.skills.length > 0 ? (
            <p className="mt-2 text-fg-secondary">{member.skills.join(', ')}</p>
          ) : null}
        </section>
      ) : null}

      {manageable ? (
        <section aria-label="Manage member" className="mt-9">
          <h3 className="h4">Manage member</h3>
          <p className="small mt-1">Only the owner and admins see this.</p>
          <label className="mt-4 block font-[650]">
            Access
            <select
              value={member.access}
              onChange={(event) => actions.setAccess(member, event.target.value === 'admin' ? 'admin' : 'member')}
              className="field mt-2"
            >
              <option value="admin">Admin</option>
              <option value="member">Member</option>
            </select>
          </label>
          <p className="small mt-2">
            {member.access === 'admin' ? 'Admins can rename the chat, invite people and remove members.' : 'Members can chat and see who is in the project.'}
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            {details.access === 'owner' ? (
              <button type="button" onClick={() => onMakeOwner(member)} className={secondaryButton}>
                Make owner
              </button>
            ) : null}
            <button type="button" onClick={() => actions.remove(member)} className={secondaryButton}>
              Remove from chat
            </button>
          </div>
        </section>
      ) : null}
    </SidePanel>
  );
}
