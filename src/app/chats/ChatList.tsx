'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@clerk/nextjs';
import { initialsOf, type ChatSummary } from '~/lib/chat-settings';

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

  return (
    <aside className={`w-full shrink-0 flex-col border-dark-subtle md:w-80 md:border-r ${className}`}>
      <div className="px-4 pb-3 pt-6">
        <h1 className="text-2xl font-bold tracking-tight text-fg">Messages</h1>
        <div className="relative mt-4">
          <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dark-muted" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder="Search chats"
            aria-label="Search chats"
            className="w-full rounded-full bg-dark-tertiary py-2.5 pl-9 pr-3 text-sm text-fg outline-none placeholder:text-dark-muted focus:ring-1 focus:ring-accent-blue"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-4">
        {loading ? (
          <div className="space-y-2 px-2 pt-2">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="h-14 animate-pulse rounded-xl bg-dark-tertiary" />
            ))}
          </div>
        ) : error ? (
          <p className="px-3 py-4 text-sm text-danger">{error}</p>
        ) : visible.length === 0 ? (
          <p className="px-3 py-4 text-sm text-fg-secondary">{items.length === 0 ? 'No chats yet.' : 'No chats match.'}</p>
        ) : (
          visible.map((item) => {
            const active = item.key === selectedKey;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onSelect(item)}
                aria-current={active ? 'true' : undefined}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${active ? 'bg-dark-tertiary' : 'hover:bg-dark-secondary'}`}
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center text-[13px] font-semibold ${
                    item.kind === 'team'
                      ? 'rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)]'
                      : 'rounded-full bg-accent-blue/12 text-accent-blue'
                  }`}
                >
                  {initialsOf(item.name)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-fg">{item.name}</span>
                  <span className="block text-xs text-dark-muted">
                    {item.kind === 'direct'
                      ? 'Direct message'
                      : `Team chat${item.memberCount ? ` · ${item.memberCount} member${item.memberCount === 1 ? '' : 's'}` : ''}`}
                  </span>
                </span>
                {item.unread ? <span className="h-2 w-2 shrink-0 rounded-full bg-accent-blue" aria-label="Unread" /> : null}
              </button>
            );
          })
        )}
        <p className="px-3 pt-4 text-xs leading-relaxed text-dark-muted">
          Every project gets its own team chat. Direct messages with people show up here too.
        </p>
      </div>
    </aside>
  );
}
