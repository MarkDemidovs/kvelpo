'use client';

import { useEffect, useRef, type ReactNode } from 'react';import { initialsOf } from '~/lib/chat-settings';

export const cardClass = 'rounded-[20px] border border-dark-subtle p-4 md:p-6';
export const fieldClass =
  'w-full rounded-xl bg-dark-tertiary px-4 py-3 text-[15px] text-fg outline-none placeholder:text-dark-muted focus:ring-1 focus:ring-accent-blue';
export const primaryButton = 'btn-primary min-h-11 !px-5 !py-2.5 !text-sm disabled:pointer-events-none disabled:opacity-40';
export const secondaryButton = 'btn-secondary min-h-11 !px-5 !py-2.5 !text-sm disabled:pointer-events-none disabled:opacity-40';
export const dangerOutlineButton =
  'inline-flex min-h-11 shrink-0 items-center justify-center rounded-full border border-danger px-5 py-2.5 text-sm font-semibold text-danger transition hover:bg-danger-bg disabled:pointer-events-none disabled:opacity-40';
export const dangerButton =
  'inline-flex min-h-11 items-center justify-center rounded-full bg-[#c42b2b] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:pointer-events-none disabled:opacity-40';

/** Calls the API and throws the server's own message when it refuses. */
export async function api<T = unknown>(url: string, method = 'GET', body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = (res.status === 204 ? null : await res.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!res.ok) throw new Error(data?.error ?? 'Something went wrong. Please try again.');
  return data as T;
}

export const errorText = (err: unknown) => (err instanceof Error ? err.message : String(err));

export function Avatar({ name, online, size = 'md' }: { name: string; online?: boolean; size?: 'md' | 'lg' }) {
  return (
    <span
      className={`relative flex shrink-0 items-center justify-center rounded-full bg-accent-blue/12 font-semibold text-accent-blue ${
        size === 'lg' ? 'h-20 w-20 text-2xl' : 'h-10 w-10 text-[13px]'
      }`}
    >
      {initialsOf(name)}
      {online ? (
        <span
          role="img"
          aria-label="Online"
          className={`absolute bottom-0 right-0 rounded-full border-2 border-dark-primary bg-success ${size === 'lg' ? 'h-4 w-4' : 'h-3 w-3'}`}
        />
      ) : null}
    </span>
  );
}

export function Switch({ checked, onChange, labelId, disabled }: { checked: boolean; onChange: (next: boolean) => void; labelId: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelId}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      // The button is 44px tall for touch; the track inside is smaller.
      className="flex h-11 shrink-0 items-center disabled:opacity-50"
    >
      <span className={`relative h-6 w-11 rounded-full transition ${checked ? 'bg-accent-blue' : 'bg-dark'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[1.375rem]' : 'left-0.5'}`} />
      </span>
    </button>
  );
}

/** Open overlays, newest last, so Escape only closes the one on top. */
const overlayStack: symbol[] = [];

/** Escape to close, focus moved in and handed back, and the page behind kept still. */
function useOverlay(onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const id = Symbol();
    overlayStack.push(id);
    const before = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ref.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (overlayStack[overlayStack.length - 1] !== id) return;
      if (event.key === 'Escape') close.current();
      if (event.key !== 'Tab' || !ref.current) return;
      const focusable = ref.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea');
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      overlayStack.splice(overlayStack.indexOf(id), 1);
      document.body.style.overflow = overflow;
      before?.focus();
    };
  }, []);

  return ref;
}

/** A centred dialog on desktop and a bottom sheet on phones. */
export function Dialog({ label, onClose, children, alert }: { label: string; onClose: () => void; children: ReactNode; alert?: boolean }) {
  const ref = useOverlay(onClose);
  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-scrim backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        ref={ref}
        tabIndex={-1}
        role={alert ? 'alertdialog' : 'dialog'}
        aria-modal="true"
        aria-label={label}
        className="max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-dark-primary p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-fg shadow-[var(--shadow-card)] outline-none sm:max-w-md sm:rounded-3xl sm:pb-6"
      >
        <span className="mx-auto -mt-2 mb-4 block h-1 w-10 rounded-full bg-dark sm:hidden" aria-hidden="true" />
        {children}
      </div>
    </div>
  );
}

/** A 480px panel sliding in from the right on desktop; the whole screen on phones. */
export function SidePanel({ label, title, onClose, children }: { label: string; title: string; onClose: () => void; children: ReactNode }) {
  const ref = useOverlay(onClose);
  return (
    <div className="fixed inset-0 z-[55] flex justify-end bg-scrim" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className="flex h-full w-full animate-panel-in flex-col bg-dark-primary text-fg outline-none md:w-[480px] md:border-l md:border-dark-subtle"
      >
        <div className="flex items-center gap-2 border-b border-dark-subtle px-3 py-2 md:flex-row-reverse md:justify-between md:px-5">
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-dark-tertiary">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path className="md:hidden" d="M15 6l-6 6 6 6" />
              <path className="hidden md:block" d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
          <span className="text-[15px] font-semibold">{title}</span>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">{children}</div>
      </div>
    </div>
  );
}

/** "Are you sure?" for the destructive actions that have no screen of their own. */
export function ConfirmDialog({
  title,
  text,
  action,
  busy,
  error,
  onConfirm,
  onClose,
}: {
  title: string;
  text: string;
  action: string;
  busy: boolean;
  error: string | null;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Dialog alert label={title} onClose={() => !busy && onClose()}>
      <h2 className="text-xl font-bold tracking-tight">{title}</h2>
      <p className="mt-3 text-sm leading-relaxed text-fg-secondary">{text}</p>
      {error ? <p className="mt-4 rounded-xl bg-danger-bg p-3 text-sm text-danger">{error}</p> : null}
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" onClick={onClose} disabled={busy} className={secondaryButton}>
          Cancel
        </button>
        <button type="button" onClick={onConfirm} disabled={busy} className={dangerButton}>
          {busy ? 'Working...' : action}
        </button>
      </div>
    </Dialog>
  );
}
