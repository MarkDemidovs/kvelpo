'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@clerk/nextjs';
import { StripeStack } from '~/app/_components/Stripes';
import type { ChatSummary } from '~/lib/chat-settings';
import { parseLanes } from '~/lib/stripes';

interface DirectThread {
  id: number;
  otherUserId: string;
  otherName: string;
  lastMessageAt: string | null;
  unread: boolean;
}

/** One row in the list: a project's team chat, or a direct message with one person. */
export interface ChatItem {
  key: string;
  kind: 'team' | 'direct';
  id: number;
  name: string;
  unread: boolean;
  otherUserId?: string;
  memberCount?: number;
}

/** Loads the signed-in user's chats. `includeDm` keeps a just-opened, still empty thread in the list. */
export function useChatItems(includeDm = Number.NaN) {
  const { isLoaded, isSignedIn } = useAuth();
  const [items, setItems] = useState<ChatItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (signal?: AbortSignal) => {
      try {
        const dmUrl = Number.isNaN(includeDm) ? '/api/dm' : `/api/dm?include=${includeDm}`;
        const [teamRes, dmRes] = await Promise.all([fetch('/api/conversations', { signal }), fetch(dmUrl, { signal })]);
        if (!teamRes.ok) throw new Error('Failed to load your chats');

        const teams = ((await teamRes.json()) as ChatSummary[]).map<ChatItem>((chat) => ({
          key: `team-${chat.id}`,
          kind: 'team',
          id: chat.id,
          name: chat.name,
          unread: chat.unread,
          memberCount: chat.memberCount,
        }));
        const directs = dmRes.ok
          ? ((await dmRes.json()) as DirectThread[]).map<ChatItem>((thread) => ({
              key: `dm-${thread.id}`,
              kind: 'direct',
              id: thread.id,
              name: thread.otherName,
              unread: thread.unread,
              otherUserId: thread.otherUserId,
            }))
          : [];
        setItems([...directs, ...teams]);
        setError(null);
        setLoading(false);
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Failed to load your chats');
        setLoading(false);
      }
    },
    [includeDm],
  );

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [isLoaded, isSignedIn, load]);

  return { items, setItems, loading, error, reload: load };
}

export function ChatList({
  items,
  loading,
  error,
  selectedKey,
  onSelect,
  className = '',
}: {
  items: ChatItem[];
  loading: boolean;
  error: string | null;
  selectedKey: string | null;
  onSelect: (item: ChatItem) => void;
  className?: string;
}) {
  const [filter, setFilter] = useState('');
  const visible = items.filter((item) => item.name.toLowerCase().includes(filter.trim().toLowerCase()));
  const groups = [
    { title: 'Projects', list: visible.filter((item) => item.kind === 'team') },
    { title: 'People', list: visible.filter((item) => item.kind === 'direct') },
  ];

  return (
    <nav aria-label="Chats" className={`min-w-0 flex-[1_1_290px] overflow-y-auto max-md:basis-full ${className}`}>
      {items.length > 6 ? (
        <input type="search" value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Search chats" aria-label="Search chats" className="field mb-3" />
      ) : null}
      {loading ? (
        <div className="grid gap-2" aria-busy="true">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-[64px] animate-pulse rounded-lg bg-dark-tertiary" />
          ))}
        </div>
      ) : error ? (
        <p role="alert" className="alert">{error}</p>
      ) : visible.length === 0 ? (
        <p className="px-3.5 py-3 text-fg-secondary">{items.length === 0 ? 'No chats yet.' : 'No chats match.'}</p>
      ) : (
        groups.map(({ title, list }) =>
          list.length === 0 ? null : (
            <div key={title} className="mb-6">
              <h2 className="mx-3.5 my-2.5 text-[18px] font-[650]">{title}</h2>
              {list.map((item) => {
                const active = item.key === selectedKey;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => onSelect(item)}
                    aria-current={active ? 'true' : undefined}
                    className={`flex w-full items-center gap-3.5 rounded-lg px-3.5 py-[13px] text-left ${active ? 'bg-dark-tertiary' : 'hover:bg-dark-secondary'}`}
                  >
                    <StripeStack lanes={item.kind === 'team' ? teamLanes(item.memberCount ?? 1) : parseLanes(item.id % 2 ? 'B' : 'C')} size={7} width={34} />
                    <span className="min-w-0 flex-1">
                      <strong className="block truncate text-[18px]">{item.name}</strong>
                      <span className="block truncate text-[16px] text-fg-secondary">
                        {item.kind === 'direct' ? 'Just the two of you' : item.memberCount === 1 ? 'Only you so far' : `${item.memberCount ?? 0} people`}
                      </span>
                    </span>
                    {item.unread ? <span className="rounded-md bg-blue px-2 py-0.5 text-[15px] font-bold text-white">New</span> : null}
                  </button>
                );
              })}
            </div>
          ),
        )
      )}
    </nav>
  );
}

const TEAM = ['B', 'C', 'Y', 'S', 'N'];
/** One bar per person, up to five. */
export const teamLanes = (people: number) => parseLanes(TEAM.slice(0, Math.max(1, Math.min(TEAM.length, people))).join(','));
