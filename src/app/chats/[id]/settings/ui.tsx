'use client';

import { useEffect, useRef, type ReactNode } from 'react';

export const primaryButton = 'btn btn-blue';
export const secondaryButton = 'btn btn-soft';
export const dangerButton = 'btn btn-danger';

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

const STRIPES = ['var(--lane-blue)', 'var(--coral)', 'var(--yellow)', 'var(--sky)', 'var(--lane-navy)'];
export const stripeColor = (index: number) => STRIPES[index % STRIPES.length]!;

/** A person's own stripe. */
export function PersonStripe({ index }: { index: number }) {
  return <span aria-hidden="true" className="block h-[30px] w-14 shrink-0 max-md:w-8" style={{ background: stripeColor(index) }} />;
}

export function Switch({ checked, onChange, labelId, disabled }: { checked: boolean; onChange: (next: boolean) => void; labelId: string; disabled?: boolean }) {
  return <button type="button" role="switch" aria-checked={checked} aria-labelledby={labelId} disabled={disabled} onClick={() => onChange(!checked)} className="switch" />;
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
      className="fixed inset-0 z-[60] flex items-end justify-center bg-scrim sm:items-center sm:p-4"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        ref={ref}
        tabIndex={-1}
        role={alert ? 'alertdialog' : 'dialog'}
        aria-modal="true"
        aria-label={label}
        className="max-h-[92dvh] w-full overflow-y-auto rounded-t-xl bg-dark-primary p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-fg outline-none sm:max-w-lg sm:rounded-xl sm:pb-6"
      >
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
        <div className="flex items-center flex-row-reverse justify-between gap-2 border-b border-dark-subtle px-5 py-2">
          <button type="button" onClick={onClose} className="link">Close</button>
          <span className="text-[18px] font-[650]">{title}</span>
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
      <h2 className="h3">{title}</h2>
      <p className="lead mt-3">{text}</p>
      {error ? <p role="alert" className="alert mt-4">{error}</p> : null}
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
