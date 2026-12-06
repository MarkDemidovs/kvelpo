'use client';

import { Suspense, useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { useAuth } from '@clerk/nextjs';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import SignInRequired from '~/app/_components/SignInRequired';
import { SYSTEM_SENDER_ID } from '~/server/chat';
import { initialsOf } from '~/lib/chat-settings';
import { ChatList, useChatItems, type ChatItem } from './ChatList';

/** A message in either kind of chat, normalised for display. */
interface ChatMessage {
  id: number;
  mine: boolean;
  system: boolean;
  senderName: string | null;
  message: string;
  createdAt: string;
}

interface TeamMessage {
  id: number;
  clerkUserId: string;
  message: string;
  createdAt: string;
  senderName: string | null;
}

interface DirectMessageRow {
  id: number;
  mine: boolean;
  message: string;
  createdAt: string;
}

function MessagesContent() {
  const { isLoaded, isSignedIn, userId } = useAuth();
  const searchParams = useSearchParams();
  const requestedDm = Number.parseInt(searchParams.get('dm') ?? '', 10);
  const requestedChat = Number.parseInt(searchParams.get('chat') ?? '', 10);
  const { items, setItems, loading, error } = useChatItems(requestedDm);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  // Phones show either the list or one chat.
  const [showThread, setShowThread] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const selected = items.find((item) => item.key === selectedKey) ?? null;

  // Open the chat named in the address, or the first one on wide screens.
  useEffect(() => {
    if (items.length === 0) return;
    const wanted = !Number.isNaN(requestedDm) ? `dm-${requestedDm}` : !Number.isNaN(requestedChat) ? `team-${requestedChat}` : null;
    if (wanted && items.some((item) => item.key === wanted)) {
      setSelectedKey((current) => current ?? wanted);
      setShowThread(true);
    } else if (window.matchMedia('(min-width: 768px)').matches) {
      setSelectedKey((current) => current ?? items[0]!.key);
    }
    // Only when the list first arrives, not on every unread change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length, requestedDm, requestedChat]);

  const loadMessages = useCallback(
    async (item: ChatItem, signal?: AbortSignal) => {
      try {
        if (item.kind === 'team') {
          const res = await fetch(`/api/messages?projectId=${item.id}`, { signal });
          if (!res.ok) throw new Error(await res.text());
          const data = (await res.json()) as TeamMessage[];
          setItems((prev) => prev.map((entry) => (entry.key === item.key && entry.unread ? { ...entry, unread: false } : entry)));
          setMessages(
            data.reverse().map((message) => ({
              id: message.id,
              mine: message.clerkUserId === userId,
              system: message.clerkUserId === SYSTEM_SENDER_ID,
              senderName: message.senderName ?? message.clerkUserId.slice(0, 8),
              message: message.message,
              createdAt: message.createdAt,
            })),
          );
        } else {
          const res = await fetch(`/api/dm/${item.id}`, { signal });
          if (!res.ok) throw new Error(await res.text());
          const data = (await res.json()) as DirectMessageRow[];
          setMessages(data.map((message) => ({ ...message, system: false, senderName: item.name })));
          setItems((prev) => prev.map((entry) => (entry.key === item.key ? { ...entry, unread: false } : entry)));
        }
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') console.error('Failed to load messages:', err);
      }
    },
    [userId, setItems],
  );

  useEffect(() => {
    if (!selected || !isSignedIn) return;
    setMessages([]);
    setMessagesLoading(true);
    const controller = new AbortController();
    void loadMessages(selected, controller.signal).finally(() => setMessagesLoading(false));
    const interval = setInterval(() => void loadMessages(selected, controller.signal), 3000);
    return () => {
      controller.abort();
      clearInterval(interval);
    };
    // Reload when the chosen chat changes, not when its unread flag flips.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected?.key, isSignedIn, loadMessages]);

  // Only scroll when a new message arrives, so reading older ones isn't interrupted by polling.
  const lastMessageId = messages[messages.length - 1]?.id;
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lastMessageId, selectedKey]);

  const send = async (event: FormEvent) => {
    event.preventDefault();
    if (!selected || !input.trim() || sending) return;
    setSending(true);
    try {
      const res =
        selected.kind === 'team'
          ? await fetch('/api/messages', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ projectId: selected.id, message: input }),
            })
          : await fetch(`/api/dm/${selected.id}`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ message: input }),
            });
      if (!res.ok) throw new Error(await res.text());
      setInput('');
      await loadMessages(selected);
    } catch (err) {
      console.error('Failed to send message:', err);
    } finally {
      setSending(false);
    }
  };

  if (isLoaded && !isSignedIn) {
    return <SignInRequired title="Sign in to see your messages" message="Every project you own or join gets a team chat here." />;
  }

  return (
    <main className="bg-dark-primary pt-14 text-fg">
      <div className="mx-auto flex h-[calc(100dvh-3.5rem-4.75rem-env(safe-area-inset-bottom))] max-w-[90rem] md:h-[calc(100dvh-3.5rem)]">
        <ChatList
          items={items}
          loading={loading}
          error={error}
          selectedKey={selectedKey}
          onSelect={(item) => {
            setSelectedKey(item.key);
            setShowThread(true);
          }}
          className={`${showThread ? 'hidden' : 'flex'} md:flex`}
        />

        {/* Thread */}
        <section className={`${showThread ? 'flex' : 'hidden'} min-w-0 flex-1 flex-col md:flex`}>
          {selected ? (
            <>
              <header className="flex items-center justify-between gap-3 border-b border-dark-subtle px-4 py-3 md:px-6">
                <div className="flex min-w-0 items-center gap-3">
                  <button type="button" onClick={() => setShowThread(false)} aria-label="Back to chats" className="rounded-full p-1.5 text-fg-secondary hover:bg-dark-tertiary md:hidden">
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true"><path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </button>
                  {selected.kind === 'team' ? (
                    <Link href={`/chats/${selected.id}/settings`} className="flex min-w-0 items-center gap-3 rounded-xl py-1 pr-2 hover:opacity-80">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--btn-primary-bg)] text-[13px] font-semibold text-[var(--btn-primary-fg)]">
                        {initialsOf(selected.name)}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[15px] font-semibold text-fg">{selected.name}</span>
                        <span className="block text-xs text-dark-muted">
                          Team chat
                          {selected.memberCount ? ` · ${selected.memberCount} member${selected.memberCount === 1 ? '' : 's'}` : ''}
                        </span>
                      </span>
                    </Link>
                  ) : (
                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-semibold text-fg">{selected.name}</p>
                      <p className="text-xs text-dark-muted">Direct message</p>
                    </div>
                  )}
                </div>
                {selected.kind === 'team' ? (
                  <div className="flex shrink-0 items-center gap-2">
                    <Link href={`/projects/${selected.id}`} className="btn-secondary hidden !px-4 !py-2 text-[13px] sm:inline-flex">
                      View project
                    </Link>
                    <Link
                      href={`/chats/${selected.id}/settings`}
                      aria-label="Chat settings"
                      title="Chat settings"
                      className="flex h-11 w-11 items-center justify-center rounded-full text-fg-secondary hover:bg-dark-tertiary hover:text-fg"
                    >
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" strokeLinecap="round" aria-hidden="true">
                        <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
                        <circle cx="16" cy="7" r="2" />
                        <circle cx="8" cy="17" r="2" />
                      </svg>
                    </Link>
                  </div>
                ) : (
                  <Link href={`/profile/${encodeURIComponent(selected.otherUserId ?? '')}`} className="btn-secondary !px-4 !py-2 text-[13px]">
                    View profile
                  </Link>
                )}
              </header>

              <div className="flex-1 overflow-y-auto px-4 py-5 md:px-6">
                {messagesLoading && messages.length === 0 ? (
                  <div className="space-y-3">
                    <div className="h-10 w-48 animate-pulse rounded-2xl bg-dark-tertiary" />
                    <div className="ml-auto h-10 w-40 animate-pulse rounded-2xl bg-dark-tertiary" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-dark-tertiary text-fg">
                      <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M21 12c0 4.4-4 8-9 8a9.9 9.9 0 01-4.3-.9L3 20l1.4-3.7C3.5 15 3 13.6 3 12c0-4.4 4-8 9-8s9 3.6 9 8z" />
                      </svg>
                    </span>
                    <p className="mt-4 text-lg font-semibold tracking-tight text-fg">
                      {selected.kind === 'direct' ? `Say hi to ${selected.name}` : 'Your team chat starts here'}
                    </p>
                    <p className="mt-2 max-w-xs text-sm leading-relaxed text-fg-secondary">
                      {selected.kind === 'direct'
                        ? 'Only the two of you can see this conversation.'
                        : `When people join ${selected.name}, you can all talk in this chat.`}
                    </p>
                  </div>
                ) : (
                  <div className="mx-auto flex max-w-3xl flex-col gap-3">
                    {messages.map((message) => {
                      if (message.system) {
                        return <p key={message.id} className="py-1 text-center text-xs text-dark-muted">{message.message}</p>;
                      }
                      return (
                        <div key={message.id} className={`flex max-w-[80%] flex-col gap-1 ${message.mine ? 'items-end self-end' : 'items-start self-start'}`}>
                          {!message.mine && selected.kind === 'team' ? <p className="px-1 text-xs font-medium text-dark-muted">{message.senderName}</p> : null}
                          <p className={`break-words rounded-2xl px-4 py-2.5 text-sm ${message.mine ? 'rounded-br-md bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)]' : 'rounded-bl-md bg-dark-tertiary text-fg'}`}>
                            {message.message}
                          </p>
                          <p className="px-1 text-[11px] text-dark-muted">
                            {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
                <div ref={endRef} />
              </div>

              <form onSubmit={(event) => void send(event)} className="flex items-center gap-3 border-t border-dark-subtle px-4 py-3 md:px-6">
                <input
                  type="text"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Write a message..."
                  aria-label="Write a message"
                  maxLength={4000}
                  disabled={sending}
                  className="flex-1 rounded-full border border-dark-subtle bg-dark-primary px-5 py-3 text-sm text-fg outline-none placeholder:text-dark-muted focus:border-accent-blue focus:ring-1 focus:ring-accent-blue"
                />
                <button
                  type="submit"
                  disabled={sending || !input.trim()}
                  aria-label="Send message"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] transition hover:opacity-90 disabled:opacity-40"
                >
                  <svg className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth={1.9} viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                  </svg>
                </button>
              </form>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
              <p className="text-lg font-semibold tracking-tight text-fg">{items.length === 0 && !loading ? 'No chats yet' : 'Select a chat'}</p>
              <p className="mt-2 max-w-xs text-sm text-fg-secondary">
                {items.length === 0 && !loading
                  ? 'Post a project or join one to get a team chat.'
                  : 'Pick a chat on the left to read it.'}
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<div className="p-10 pt-24 text-center text-fg-secondary">Loading...</div>}>
      <MessagesContent />
    </Suspense>
  );
}
