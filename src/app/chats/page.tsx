'use client';

import { Suspense, useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { useAuth } from '@clerk/nextjs';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import SignInRequired from '~/app/_components/SignInRequired';
import { SYSTEM_SENDER_ID } from '~/server/chat';
import { laneCss } from '~/lib/cover';
import { ChatList, teamLanes, useChatItems, type ChatItem } from './ChatList';

/** A message in either kind of chat, normalised for display. */
interface ChatMessage {
  id: number;
  mine: boolean;
  system: boolean;
  senderId: string;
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
  const [sendError, setSendError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const selected = items.find((item) => item.key === selectedKey) ?? null;

  // Open the chat named in the address, or the first one on wide screens.
  useEffect(() => {
    if (items.length === 0) return;
    const wanted = !Number.isNaN(requestedDm) ? `dm-${requestedDm}` : !Number.isNaN(requestedChat) ? `team-${requestedChat}` : null;
    if (wanted && items.some((item) => item.key === wanted)) {
      setSelectedKey((current) => current ?? wanted);
      setShowThread(true);
    } else if (window.matchMedia('(min-width: 861px)').matches) {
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
              senderId: message.clerkUserId,
              senderName: message.senderName ?? 'Team member',
              message: message.message,
              createdAt: message.createdAt,
            })),
          );
        } else {
          const res = await fetch(`/api/dm/${item.id}`, { signal });
          if (!res.ok) throw new Error(await res.text());
          const data = (await res.json()) as DirectMessageRow[];
          setMessages(data.map((message) => ({ ...message, system: false, senderId: item.otherUserId ?? '', senderName: item.name })));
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
    setSentAfter(Number.POSITIVE_INFINITY);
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
    const box = scrollRef.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [lastMessageId, selectedKey]);

  /** The newest message when Send was pressed. Your own messages after it rise into place. */
  const [sentAfter, setSentAfter] = useState(Number.POSITIVE_INFINITY);

  const send = async (event: FormEvent) => {
    event.preventDefault();
    if (!selected || !input.trim() || sending) return;
    setSending(true);
    setSendError(null);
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
      setSentAfter(messages[messages.length - 1]?.id ?? 0);
      setInput('');
      await loadMessages(selected);
    } catch (err) {
      console.error('Failed to send message:', err);
      setSendError("Your message wasn't sent. Please try again.");
    } finally {
      setSending(false);
    }
  };

  if (isLoaded && !isSignedIn) {
    return <SignInRequired title="Sign in to see your messages" message="Every project you own or join gets a team chat here." />;
  }

  // Everyone else gets a colour in the order they first wrote; yours is always blue.
  const others = [...new Set(messages.filter((message) => !message.mine && !message.system).map((message) => message.senderId))];

  return (
    <main className="wrap flex flex-wrap items-stretch gap-x-10 gap-y-7 pb-16 pt-4">
      <h1 className="sr-only">Messages</h1>
      <ChatList
        items={items}
        loading={loading}
        error={error}
        selectedKey={selectedKey}
        onSelect={(item) => {
          setSelectedKey(item.key);
          setShowThread(true);
        }}
        className={`${showThread ? 'max-md:hidden' : ''} md:max-h-[calc(100dvh-var(--nav-h)-40px)]`}
      />

      {selected ? (
        <section
          aria-label={selected.kind === 'team' ? `${selected.name} team chat` : `Chat with ${selected.name}`}
          className={`${showThread ? '' : 'max-md:hidden'} flex h-[calc(100dvh-var(--nav-h)-40px)] min-h-[480px] min-w-0 flex-[3_1_540px] flex-col max-md:basis-full`}
        >
          <div className="flex flex-wrap items-center justify-between gap-x-8 pb-3.5 pt-1.5">
            <div className="min-w-0">
              <button type="button" onClick={() => setShowThread(false)} className="link md:hidden">All chats</button>
              <h2 className="truncate pb-1 text-[38px] font-bold leading-[1.1] tracking-[-0.035em] [font-stretch:114%] max-md:text-[30px]">{selected.name}</h2>
            </div>
            <div className="flex flex-wrap items-center gap-x-4">
              {selected.kind === 'team' ? (
                <>
                  <Link href={`/projects/${selected.id}`} className="link !text-[16px]">See project</Link>
                  <Link href={`/chats/${selected.id}/settings`} className="link !text-[16px]">Chat settings</Link>
                </>
              ) : (
                <Link href={`/profile/${encodeURIComponent(selected.otherUserId ?? '')}`} className="link !text-[16px]">See profile</Link>
              )}
            </div>
          </div>
          <div aria-hidden="true" className="grid gap-[3px]">
            {(selected.kind === 'team' ? teamLanes(selected.memberCount ?? 1) : teamLanes(2)).map((lane, index) => (
              <span key={index} className="block h-2" style={{ background: laneCss(lane.color, 'White') }} />
            ))}
          </div>

          <div ref={scrollRef} tabIndex={0} aria-label="Messages in this chat" role="log" className="flex flex-1 flex-col gap-1.5 overflow-y-auto py-6 outline-offset-[-3px]">
            {messagesLoading && messages.length === 0 ? (
              <div className="mt-auto grid gap-1.5" aria-busy="true">
                <div className="mr-[14%] h-[84px] animate-pulse bg-dark-tertiary" />
                <div className="ml-[30%] h-[84px] animate-pulse bg-dark-tertiary" />
              </div>
            ) : messages.length === 0 ? (
              <div className="my-auto max-w-[520px]">
                <p className="h3">{selected.kind === 'direct' ? `Say hi to ${selected.name}.` : 'Your team chat starts here.'}</p>
                <p className="lead mt-2.5">{selected.kind === 'direct' ? 'Only the two of you can see this.' : `Everyone who joins ${selected.name} can read and write here.`}</p>
              </div>
            ) : (
              messages.map((message, index) => {
                if (message.system) return <p key={message.id} className="small py-2.5">{message.message}</p>;
                const color = BUBBLES[Math.max(0, others.indexOf(message.senderId)) % BUBBLES.length]!;
                return (
                  <div
                    key={message.id}
                    className={`px-[26px] py-[18px] max-md:px-[18px] max-md:py-3.5 ${index === 0 ? 'mt-auto' : ''} ${message.mine && message.id > sentAfter ? 'bubble-in' : ''} ${message.mine ? 'ml-[30%] bg-blue text-white max-md:ml-[14%]' : 'mr-[20%] text-navy max-md:mr-[8%]'}`}
                    style={message.mine ? undefined : { background: color }}
                  >
                    <span className="flex flex-wrap items-baseline justify-between gap-x-4 text-[16px]">
                      <strong>{message.mine ? 'You' : message.senderName}</strong>
                      <time dateTime={message.createdAt}>{timeOf(message.createdAt)}</time>
                    </span>
                    <p className="mt-0.5 whitespace-pre-line text-[clamp(18px,1.6vw,22px)] font-medium leading-[1.35] tracking-[-0.01em] [overflow-wrap:anywhere]">{message.message}</p>
                  </div>
                );
              })
            )}
          </div>

          {sendError ? <p role="alert" className="alert mb-2">{sendError}</p> : null}
          <form onSubmit={(event) => void send(event)} className="flex gap-2">
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={selected.kind === 'team' ? 'Message the team' : `Message ${selected.name}`}
              aria-label={selected.kind === 'team' ? `Message the ${selected.name} team` : `Message ${selected.name}`}
              maxLength={4000}
              className="field min-w-0 flex-1"
              autoComplete="off"
            />
            <button type="submit" disabled={sending || !input.trim()} className="btn btn-blue !min-h-[54px]">Send</button>
          </form>
        </section>
      ) : loading ? (
        <div className="min-h-[480px] flex-[3_1_540px] max-md:hidden" />
      ) : (
        <section className="min-w-0 flex-[3_1_540px] pt-2.5 max-md:order-first">
          <h2 className="h2">{items.length === 0 ? 'No chats yet.' : 'Pick a chat.'}</h2>
          <p className="lead mb-6 mt-3.5 max-w-[520px]">{items.length === 0 ? 'Every project gets its own chat. Start one, or join one, and it shows up here.' : 'Your projects and the people you write with are in the list.'}</p>
          {items.length === 0 ? (
            <div className="flex flex-wrap gap-3">
              <Link href="/explore" className="btn btn-blue">Explore projects</Link>
              <Link href="/new" className="btn btn-soft">New project</Link>
            </div>
          ) : null}
        </section>
      )}
    </main>
  );
}

const BUBBLES = ['var(--coral)', 'var(--yellow)', 'var(--sky)'];

function timeOf(value: string) {
  const date = new Date(value);
  const time = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return date.toDateString() === new Date().toDateString() ? time : `${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}, ${time}`;
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<main className="wrap pt-11 text-fg-secondary">Loading...</main>}>
      <MessagesContent />
    </Suspense>
  );
}
