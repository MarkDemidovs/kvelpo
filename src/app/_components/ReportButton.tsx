"use client";

import { useAuth } from "@clerk/nextjs";
import { useState, type FormEvent } from "react";
import { MAX_REPORT_DETAILS, REPORT_REASONS, type ReportReason, type ReportTargetType } from "~/lib/reports";

interface ReportButtonProps {
  targetType: ReportTargetType;
  targetId: string | number;
  /** Shown in the dialog title, e.g. the project or person's name. */
  targetLabel: string;
}

export default function ReportButton({ targetType, targetId, targetLabel }: ReportButtonProps) {
  const { isSignedIn } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason | "">("");
  const [details, setDetails] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // honeypot, hidden from people
  const [emailed, setEmailed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  // Anyone can report, signed in or not.
  const open = () => setIsOpen(true);

  const close = () => {
    setIsOpen(false);
    setReason("");
    setDetails("");
    setEmail("");
    setError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!reason) {
      setError("Please pick a reason.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetType, targetId, reason, details, email, website }),
      });
      const result = (await res.json().catch(() => null)) as { error?: string; emailed?: boolean } | null;
      if (!res.ok) {
        throw new Error(result?.error ?? "Couldn't send the report. Please try again.");
      }
      setEmailed(Boolean(result?.emailed));
      setSubmitted(true);
      close();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSubmitting(false);
    }
  };

  const noun = targetType === "project" ? "project" : "profile";

  return (
    <>
      {submitted ? (
        <span className="text-xs text-dark-muted" role="status">
          Thanks, we received your report and will review this {noun}.
          {isSignedIn ? " You'll get a notification when we have." : emailed ? " We emailed you a confirmation." : ""}
        </span>
      ) : (
        <button
          type="button"
          onClick={open}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-dark-muted transition hover:text-danger"
        >
          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 21V4m0 0h11l-1.5 4L15 12H4" />
          </svg>
          Report {noun}
        </button>
      )}

      {isOpen ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-scrim px-4 backdrop-blur-sm" onClick={close}>
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="card-raised w-full max-w-md space-y-4 p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-dialog-title"
          >
            <div>
              <h2 id="report-dialog-title" className="text-lg font-semibold text-fg">
                Report {noun}
              </h2>
              <p className="mt-1 truncate text-sm text-fg-secondary">{targetLabel}</p>
            </div>

            <fieldset className="space-y-2">
              <legend className="mb-2 text-sm font-medium text-fg-secondary">What&apos;s wrong?</legend>
              {(Object.entries(REPORT_REASONS) as [ReportReason, string][]).map(([value, label]) => (
                <label
                  key={value}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition ${
                    reason === value ? "border-accent-blue text-fg" : "border-dark-subtle text-fg-secondary hover:bg-dark-tertiary"
                  }`}
                >
                  <input
                    type="radio"
                    name="reason"
                    value={value}
                    checked={reason === value}
                    onChange={() => setReason(value)}
                    className="accent-accent-blue"
                  />
                  {label}
                </label>
              ))}
            </fieldset>

            <label className="block">
              <span className="text-sm font-medium text-fg-secondary">Anything else we should know? (optional)</span>
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                rows={3}
                maxLength={MAX_REPORT_DETAILS}
                className="mt-1.5 block w-full rounded-xl border border-dark-subtle bg-dark-tertiary px-3.5 py-2.5 text-sm text-fg placeholder-dark-muted focus:border-accent-blue focus:outline-none focus:ring-1 focus:ring-accent-blue"
              />
            </label>

            {!isSignedIn ? (
              <label className="block">
                <span className="text-sm font-medium text-fg-secondary">Your email (optional)</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  maxLength={320}
                  autoComplete="email"
                  className="mt-1.5 block w-full rounded-xl border border-dark-subtle bg-dark-tertiary px-3.5 py-2.5 text-sm text-fg placeholder-dark-muted focus:border-accent-blue focus:outline-none focus:ring-1 focus:ring-accent-blue"
                />
                <span className="mt-1 block text-xs text-dark-muted">Only used to confirm we got your report and to tell you when we&apos;ve reviewed it. We delete it then.</span>
              </label>
            ) : null}

            <input
              type="text"
              name="website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="absolute left-[-9999px] h-0 w-0 opacity-0"
            />

            {error ? <p className="text-sm text-danger">{error}</p> : null}

            <div className="flex justify-end gap-3">
              <button type="button" onClick={close} className="btn-secondary !px-4 !py-2 text-sm">
                Cancel
              </button>
              <button type="submit" disabled={submitting} className="btn-primary !px-4 !py-2 text-sm disabled:cursor-not-allowed disabled:opacity-60">
                {submitting ? "Sending..." : "Send report"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </>
  );
}
