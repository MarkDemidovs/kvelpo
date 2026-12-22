"use client";

import Link from "next/link";
import { useState } from "react";

export interface Applicant {
  id: number;
  clerkUserId: string;
  applicantFullName: string | null;
  roleTitle: string | null;
  status: string;
  message: string | null;
}

const COLORS = ["var(--coral)", "var(--yellow)", "var(--sky)"];

export const personName = (name: string | null | undefined) => (name?.trim() ? name.trim() : "Kvelpo member");

/** People waiting for an answer, one bar each. Accepting someone runs their bar across the whole page. */
export default function Applicants({ projectId, applicants, onChanged }: { projectId: number; applicants: Applicant[]; onChanged: () => void }) {
  // Answered here just now; they stay in view until the page is opened again.
  const [answered, setAnswered] = useState<Record<number, "accepted" | "rejected">>({});
  const [busy, setBusy] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const shown = applicants.filter((applicant) => applicant.status === "pending" || answered[applicant.id]);
  if (shown.length === 0) return null;
  const waiting = shown.filter((applicant) => applicant.status === "pending" && !answered[applicant.id]).length;

  const answer = async (applicant: Applicant, status: "accepted" | "rejected") => {
    setBusy(applicant.id);
    setError(null);
    try {
      const res = await fetch(`/api/projects/${projectId}/applications/${applicant.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? "That didn't work. Please try again.");
      }
      setAnswered((current) => ({ ...current, [applicant.id]: status }));
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(null);
    }
  };

  return (
    <section id="applications" className="band scroll-mt-4 py-[88px]">
      <div className="wrap">
        <h2 className="h2 mb-9" aria-live="polite">
          {waiting === 0 ? "Everyone has an answer" : waiting === 1 ? "1 person wants to join" : `${waiting} people want to join`}
        </h2>
        {error ? <p role="alert" className="alert mb-6">{error}</p> : null}
      </div>
      {shown.map((applicant, index) => {
        const result = answered[applicant.id];
        return (
          <div key={applicant.id} className="mb-2 flex min-h-[104px] flex-wrap items-center">
            <div className="bar flex min-h-[104px] min-w-0 shrink-0 grow-0 items-center justify-between gap-5 py-4 pl-[var(--side)] pr-6 text-navy max-md:!basis-full" style={{ flexBasis: result === "accepted" ? "100%" : "36%", background: COLORS[index % COLORS.length], ["--focus" as string]: "#0A1230" }}>
              <span className="min-w-0">
                <Link href={`/profile/${encodeURIComponent(applicant.clerkUserId)}`} className="block text-[clamp(24px,2.4vw,34px)] font-bold leading-[1.1] tracking-[-0.03em] [font-stretch:112%] [overflow-wrap:anywhere] hover:underline">
                  {personName(applicant.applicantFullName)}
                </Link>
                {applicant.roleTitle ?? "Any role"}
              </span>
              {result === "accepted" ? (
                <Link href={`/chats?chat=${projectId}`} className="btn btn-navy md:mr-[clamp(0px,2.6vw,36px)]">On the team. Open chat</Link>
              ) : null}
            </div>
            {result !== "accepted" ? (
              <div className="flex min-w-0 flex-[1_1_320px] flex-wrap items-center justify-between gap-x-7 gap-y-3.5 py-4 pl-[clamp(18px,2.6vw,40px)] pr-[var(--side)]">
                <p className="flex-[1_1_300px] whitespace-pre-line text-[20px] leading-[1.4] [overflow-wrap:anywhere]">{applicant.message?.trim() ? applicant.message : "No message."}</p>
                {result === "rejected" ? (
                  <strong>Declined</strong>
                ) : (
                  <span className="flex flex-wrap gap-2">
                    <button type="button" className="btn btn-white" disabled={busy !== null} onClick={() => void answer(applicant, "accepted")}>Accept</button>
                    <button type="button" className="btn btn-glass" disabled={busy !== null} onClick={() => void answer(applicant, "rejected")}>Decline</button>
                  </span>
                )}
              </div>
            ) : null}
          </div>
        );
      })}
    </section>
  );
}
