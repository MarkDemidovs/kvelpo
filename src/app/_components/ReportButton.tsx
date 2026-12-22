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
        <span className="small mt-2 block" role="status">
          Thanks, we received your report and will review this {noun}.
          {isSignedIn ? " You'll get a notification when we have." : emailed ? " We emailed you a confirmation." : ""}
        </span>
      ) : (
        <button
          type="button"
          onClick={open}
className="link link-quiet"
        >
          Report {noun}
        </button>
      )}

      {isOpen ? (
        <div className="fixed inset-0 z-[60] flex bg-scrim overflow-y-auto p-4" onClick={close}>
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="card-raised m-auto w-full max-w-md space-y-4 p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-dialog-title"
          >
            <div>
              <h2 id="report-dialog-title" className="h4">
                Report {noun}
              </h2>
              <p className="mt-1 truncate text-sm text-fg-secondary">{targetLabel}</p>
            </div>

            <fieldset className="space-y-2">
              <legend className="field-label">What&apos;s wrong?</legend>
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
                    className="h-5 w-5 accent-blue"
                  />
                  {label}
                </label>
              ))}
            </fieldset>

            <label className="block">
              <span className="field-label">Anything else we should know? (optional)</span>
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                rows={3}
                maxLength={MAX_REPORT_DETAILS}
                className="field"
              />
            </label>

            {!isSignedIn ? (
              <label className="block">
                <span className="field-label">Your email (optional)</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  maxLength={320}
                  autoComplete="email"
                  className="field"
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

            {error ? <p role="alert" className="alert">{error}</p> : null}

            <div className="flex justify-end gap-3">
              <button type="button" onClick={close} className="btn btn-soft">
                Cancel
              </button>
              <button type="submit" disabled={submitting} className="btn btn-blue">
                {submitting ? "Sending..." : "Send report"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </>
  );
}
