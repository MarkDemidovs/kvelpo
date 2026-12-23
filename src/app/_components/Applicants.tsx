"use client";

import Link from "next/link";
import { useState } from "react";
import AcceptRow from "./AcceptRow";
import StripeButton from "./StripeButton";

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
    // The colour starts running at once. If saving fails it runs back.
    if (status === "accepted") setAnswered((current) => ({ ...current, [applicant.id]: status }));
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
      setAnswered((current) => {
        const rest = { ...current };
        delete rest[applicant.id];
        return rest;
      });
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(null);
    }
  };

  return (
    <section id="applications" className="band py-[88px]">
      <div className="wrap">
        <h2 className="h2 mb-9" aria-live="polite">
          {waiting === 0 ? "Everyone has an answer" : waiting === 1 ? "1 person wants to join" : `${waiting} people want to join`}
        </h2>
        {error ? <p role="alert" className="alert mb-6">{error}</p> : null}
      </div>
      {shown.map((applicant, index) => {
        const result = answered[applicant.id];
        const color = COLORS[index % COLORS.length]!;
        return (
          <AcceptRow
            key={applicant.id}
            color={color}
            accepted={result === "accepted"}
            person={
              <>
                <Link href={`/profile/${encodeURIComponent(applicant.clerkUserId)}`} className="block text-[clamp(24px,2.4vw,34px)] font-bold leading-[1.1] tracking-[-0.03em] [font-stretch:112%] [overflow-wrap:anywhere] hover:underline">
                  {personName(applicant.applicantFullName)}
                </Link>
                {applicant.roleTitle ?? "Any role"}
              </>
            }
            done={
              <>
                <strong className="text-[22px]">On the team</strong>
                <Link href={`/chats?chat=${projectId}`} className="btn btn-navy">Open chat</Link>
              </>
            }
          >
            <p className="flex-[1_1_300px] whitespace-pre-line text-[20px] leading-[1.4] [overflow-wrap:anywhere]">{applicant.message?.trim() ? applicant.message : "No message."}</p>
            {result === "rejected" ? (
              <strong>Declined</strong>
            ) : (
              <span className="flex flex-wrap gap-2">
                <StripeButton filled={result === "accepted"} color={color} hint className="btn-outline" disabled={busy !== null} onClick={() => void answer(applicant, "accepted")}>Accept</StripeButton>
                <button type="button" className="btn btn-glass" disabled={busy !== null} onClick={() => void answer(applicant, "rejected")}>Decline</button>
              </span>
            )}
          </AcceptRow>
        );
      })}
    </section>
  );
}
