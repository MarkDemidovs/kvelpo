import type { Metadata } from "next";
import Link from "next/link";
import { COMPANY } from "~/lib/company";
import { SUPPORT_EMAILS } from "~/lib/support";
import SupportForm from "./SupportForm";

export const metadata: Metadata = {
  title: "Contact support",
  description: "Questions, problems, or feedback? Message the kvelpo team and we'll reply by email.",
  alternates: { canonical: "/support" },
};

export default function SupportPage() {
  const mailto = `mailto:${SUPPORT_EMAILS.join(",")}?subject=${encodeURIComponent("kvelpo support")}`;

  return (
    <main className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <p className="label-eyebrow">Support</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-fg">How can we help?</h1>
      <p className="mt-3 text-[15px] leading-relaxed text-fg-secondary">
        Questions, something not working, or an idea for kvelpo? Send us a message. It goes straight to the two of us who
        build kvelpo, and we&apos;ll reply to your email, usually within a day or two.
      </p>

      <SupportForm />

      <div className="card-raised mt-6 p-6">
        <p className="text-sm font-medium text-fg">Prefer email?</p>
        <p className="mt-1 text-sm text-fg-secondary">
          Write to{" "}
          {SUPPORT_EMAILS.map((email, i) => (
            <span key={email}>
              {i > 0 ? " and " : ""}
              <a href={`mailto:${email}`} className="text-accent-blue hover:underline">
                {email}
              </a>
            </span>
          ))}
          .
        </p>
        <a href={mailto} className="btn-secondary mt-4 inline-flex !px-4 !py-2 text-sm">
          Email us both
        </a>
      </div>

      <div className="card-raised mt-6 p-6" id="contact-points">
        <p className="text-sm font-medium text-fg">Contact points</p>
        <ul className="mt-2 space-y-2 text-sm text-fg-secondary">
          <li>
            <strong className="text-fg">For users:</strong> this page and the contact form above.
          </li>
          <li>
            <strong className="text-fg">For authorities</strong> (including under the EU Digital Services Act):{" "}
            <a href={`mailto:${COMPANY.legalEmail}`} className="text-accent-blue hover:underline">{COMPANY.legalEmail}</a>
          </li>
          <li>
            <strong className="text-fg">Languages:</strong> Latvian and English.
          </li>
          <li>
            <strong className="text-fg">Report illegal content:</strong> use the Report button on a project or profile (you don&apos;t need an account), or write to{" "}
            <a href={`mailto:${COMPANY.legalEmail}`} className="text-accent-blue hover:underline">{COMPANY.legalEmail}</a> about anything else, such as a message.
          </li>
          <li>
            <strong className="text-fg">Appeal a decision:</strong> see <Link href="/terms#moderation" className="text-accent-blue hover:underline">how appeals work</Link>.
          </li>
          <li>
            <strong className="text-fg">Withdraw from a purchase:</strong> see <Link href="/withdrawal" className="text-accent-blue hover:underline">your right of withdrawal</Link>.
          </li>
        </ul>
      </div>
    </main>
  );
}
