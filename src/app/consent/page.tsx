import Link from "next/link";
import type { Metadata } from "next";
import { AUTHORITIES, COMPANY } from "~/lib/company";

export const metadata: Metadata = {
  title: "Privacy choices",
  description: "Your privacy choices and data rights on kvelpo.",
  alternates: { canonical: "/consent" },
};

export default function ConsentPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16 bg-dark-primary">
      <p className="label-eyebrow">Your privacy choices</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-fg">Privacy choices</h1>
      <p className="mt-2 text-xs text-dark-muted">Last updated: November 22, 2026</p>
      <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-fg-secondary">
        At kvelpo, we respect your privacy and give you control over your personal data. This page explains your choices and how to use them.
      </p>

      <div className="mt-8 space-y-5">
        <div className="card-raised p-6">
          <p className="label-eyebrow">Cookies</p>
          <p className="mt-3 text-sm leading-relaxed text-fg-secondary">
            kvelpo only uses cookies and browser storage that are needed to run the site (staying signed in, security) or that you asked for (your theme and language). We use no analytics, advertising, or personalization cookies, so there is nothing to accept or reject and no cookie banner. The full list is in our{" "}
            <Link href="/cookies" className="text-accent-blue hover:underline">Cookie Policy</Link>.
          </p>
        </div>

        <div className="card-raised p-6">
          <p className="label-eyebrow">Withdrawing consent</p>
          <p className="mt-3 text-sm leading-relaxed text-fg-secondary">
            We do not currently rely on your consent for any processing. If we ever add optional cookies or similar, we will ask you first, nothing optional will load before you choose, rejecting will be as easy as accepting, and you will be able to withdraw your consent here with one click. Withdrawing consent never affects what we did lawfully before.
          </p>
        </div>

        <div className="card-raised p-6">
          <p className="label-eyebrow">Choices you can make today</p>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-fg-secondary">
            <li>
              <strong className="text-fg">Browse privately:</strong> owners of projects you view will not see your name. Switch it on in{" "}
              <Link href="/settings" className="text-accent-blue hover:underline">Settings</Link>.
            </li>
            <li>
              <strong className="text-fg">Delete your account:</strong> in{" "}
              <Link href="/settings" className="text-accent-blue hover:underline">Settings</Link>. Your profile and projects are erased immediately, with no grace period, and you are deleted from our sign-in provider too.
            </li>
            <li>
              <strong className="text-fg">Object to project view insights:</strong> switch on Browse privately, or write to{" "}
              <a href={`mailto:${COMPANY.privacyEmail}`} className="text-accent-blue hover:underline">{COMPANY.privacyEmail}</a>.
            </li>
          </ul>
        </div>

        <div>
          <p className="label-eyebrow">Your data rights (GDPR)</p>
          <p className="mt-3 text-sm text-fg-secondary">
            Under the General Data Protection Regulation you have the following rights. Exercise them from your{" "}
            <Link href="/profile" className="text-accent-blue hover:underline">profile settings</Link>, or by contacting{" "}
            <a href={`mailto:${COMPANY.privacyEmail}`} className="text-accent-blue hover:underline">{COMPANY.privacyEmail}</a>.
          </p>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {[
              { title: "Right to Access", body: "Request a copy of your personal data" },
              { title: "Right to Rectification", body: "Correct inaccurate or incomplete data" },
              { title: "Right to Erasure", body: "Request deletion of your personal data" },
              { title: "Right to Portability", body: "Receive your data in a structured format" },
              { title: "Right to Restrict", body: "Limit processing of your personal data" },
              { title: "Right to Object", body: "Object to processing based on legitimate interests" },
              { title: "Right to Withdraw Consent", body: "Withdraw any consent you gave, at any time" },
              { title: "Right to Complain", body: "Complain to the Data State Inspectorate" },
            ].map((right) => (
              <div key={right.title} className="card-raised p-4.5">
                <p className="text-sm font-semibold text-fg">{right.title}</p>
                <p className="mt-1 text-xs text-fg-secondary">{right.body}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-fg-secondary">
            You can complain to <a href={AUTHORITIES.dataProtection.url} className="text-accent-blue hover:underline" target="_blank" rel="noreferrer">{AUTHORITIES.dataProtection.name}</a>, {AUTHORITIES.dataProtection.url.replace("https://", "")}.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="card-raised p-6">
            <p className="label-eyebrow">Legal basis</p>
            <div className="mt-3 space-y-2.5 text-sm text-fg-secondary">
              <p>Every purpose is linked to its legal basis (contract, legal obligation, legitimate interests) in a table in our <Link href="/privacy" className="text-accent-blue hover:underline">Privacy Policy</Link>.</p>
            </div>
          </div>
          <div className="card-raised p-6">
            <p className="label-eyebrow">Service providers</p>
            <div className="mt-3 space-y-2.5 text-sm text-fg-secondary">
              <p><strong className="text-fg">Clerk:</strong> sign-in and account data</p>
              <p><strong className="text-fg">Stripe:</strong> payments</p>
              <p><strong className="text-fg">Vercel:</strong> hosting</p>
              <p><strong className="text-fg">Neon:</strong> database hosting</p>
              <p><strong className="text-fg">Zoho:</strong> email</p>
            </div>
            <p className="mt-3 text-xs text-dark-muted">Each of these has its own privacy policy. Where they are outside the EU, the safeguards are described in our Privacy Policy.</p>
          </div>
        </div>

        <div className="card-raised p-6">
          <p className="label-eyebrow">Data retention</p>
          <p className="mt-3 text-sm leading-relaxed text-fg-secondary">
            We keep your data only as long as needed. When you delete your account, your profile and projects are erased immediately and you are deleted from our sign-in provider; there is no grace period. Some records are kept for the periods listed in our Privacy Policy, for example accounting records for up to 7 years, without the link to you.
          </p>
        </div>

        <div>
          <p className="label-eyebrow">Additional resources</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/privacy" className="btn-secondary !px-4 !py-2 text-sm">Privacy Policy</Link>
            <Link href="/cookies" className="btn-secondary !px-4 !py-2 text-sm">Cookie Policy</Link>
            <Link href="/data-retention" className="btn-secondary !px-4 !py-2 text-sm">Data Retention</Link>
            <Link href="/terms" className="btn-secondary !px-4 !py-2 text-sm">Terms of Service</Link>
            <Link href="/profile" className="btn-secondary !px-4 !py-2 text-sm">Manage Account</Link>
          </div>
        </div>

        <p className="text-sm text-fg-secondary">
          For privacy-related questions or to exercise your rights, contact us at{" "}
          <a href={`mailto:${COMPANY.privacyEmail}`} className="text-accent-blue hover:underline">{COMPANY.privacyEmail}</a>.
        </p>
      </div>
    </main>
  );
}
