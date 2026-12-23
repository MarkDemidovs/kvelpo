import type { ReactNode } from "react";

/** One applicant. Accepting them runs their colour across the whole row, downwards on phones. */
export default function AcceptRow({ color, accepted, person, done, children }: { color: string; accepted: boolean; person: ReactNode; done: ReactNode; children: ReactNode }) {
  return (
    <div className="accept-row" style={{ ["--row" as string]: color }}>
      <div aria-hidden="true" className="accept-fill" data-on={accepted} />
      <div className="accept-name">{person}</div>
      <div className="accept-text">
        <div className="accept-before" data-on={accepted}>{children}</div>
        <div className="accept-after" data-on={accepted}>{done}</div>
      </div>
    </div>
  );
}
