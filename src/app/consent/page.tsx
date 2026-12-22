import Link from "next/link";
import PolicyNav from "~/app/_components/PolicyNav";
import Stripes from "~/app/_components/Stripes";
import type { Metadata } from "next";
import { AUTHORITIES, COMPANY } from "~/lib/company";

export const metadata: Metadata = {
  title: "Privacy choices",
  description: "Your privacy choices and data rights on kvelpo.",
  alternates: { canonical: "/consent" },
};

export default function ConsentPage() {
  return (
    <main className="wrap flex flex-wrap items-start gap-x-20 gap-y-9 pb-28 pt-11">
      <PolicyNav lang="en" />
      <article className="min-w-0 flex-[999_1_560px] max-md:basis-full">
      <h1 className="h1">Run with your name off.</h1>
      <p className="small mt-4">Last updated: November 22, 2026</p>
      <p className="lead-lg mt-3 max-w-[620px]">
        At kvelpo, we respect your privacy and give you control over your personal data. This page explains your choices and how to use them.
      </p>

      <div className="my-8"><Stripes route="wide" lanes="C,-B,Y,S" background="White" height="clamp(150px, 20vw, 300px)" label="One empty stripe among three filled ones" /></div>
      <div className="space-y-11">
        <div>
          <h2 className="h4">Cookies</h2>
          <p className="mt-3 max-w-[70ch] text-fg-secondary">
            kvelpo only uses cookies and browser storage that are needed to run the site (staying signed in, security) or that you asked for (your theme and language). We use no analytics, advertising, or personalization cookies, so there is nothing to accept or reject and no cookie banner. The full list is in our{" "}
            <Link href="/cookies" className="link-inline">Cookie Policy</Link>.
          </p>
        </div>

        <div>
          <h2 className="h4">Withdrawing consent</h2>
          <p className="mt-3 max-w-[70ch] text-fg-secondary">
            We do not currently rely on your consent for any processing. If we ever add optional cookies or similar, we will ask you first, nothing optional will load before you choose, rejecting will be as easy as accepting, and you will be able to withdraw your consent here with one click. Withdrawing consent never affects what we did lawfully before.
          </p>
        </div>

        <div>
          <h2 className="h4">Choices you can make today</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-fg-secondary">
            <li>
              <strong className="text-fg">Browse privately:</strong> owners of projects you view will not see your name. Switch it on in{" "}
              <Link href="/settings" className="link-inline">Settings</Link>.
            </li>
            <li>
              <strong className="text-fg">Delete your account:</strong> in{" "}
              <Link href="/settings" className="link-inline">Settings</Link>. Your profile and projects are erased immediately, with no grace period, and you are deleted from our sign-in provider too.
            </li>
            <li>
              <strong className="text-fg">Object to project view insights:</strong> switch on Browse privately, or write to{" "}
              <a href={`mailto:${COMPANY.privacyEmail}`} className="link-inline">{COMPANY.privacyEmail}</a>.
            </li>
          </ul>
        </div>

        <div>
          <h2 className="h4">Your data rights (GDPR)</h2>
          <p className="mt-3 text-fg-secondary">
            Under the General Data Protection Regulation you have the following rights. Exercise them from your{" "}
            <Link href="/settings" className="link-inline">settings</Link>, or by contacting{" "}
            <a href={`mailto:${COMPANY.privacyEmail}`} className="link-inline">{COMPANY.privacyEmail}</a>.
          </p>
          <div className="mt-3">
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
              <div key={right.title} className="row flex flex-wrap gap-x-7 gap-y-1 !py-4">
                <strong className="flex-[0_0_230px]">{right.title}</strong>
                <span className="flex-[1_1_260px] text-fg-secondary">{right.body}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-fg-secondary">
            You can complain to <a href={AUTHORITIES.dataProtection.url} className="link-inline" target="_blank" rel="noreferrer">{AUTHORITIES.dataProtection.name}</a>, {AUTHORITIES.dataProtection.url.replace("https://", "")}.
          </p>
        </div>

        <div className="grid gap-11 sm:grid-cols-2">
          <div>
            <h2 className="h4">Legal basis</h2>
            <div className="mt-3 space-y-2.5 text-fg-secondary">
              <p>Every purpose is linked to its legal basis (contract, legal obligation, legitimate interests) in a table in our <Link href="/privacy" className="link-inline">Privacy Policy</Link>.</p>
            </div>
          </div>
          <div>
            <h2 className="h4">Service providers</h2>
            <div className="mt-3 space-y-2.5 text-fg-secondary">
              <p><strong className="text-fg">Clerk:</strong> sign-in and account data</p>
              <p><strong className="text-fg">Stripe:</strong> payments</p>
              <p><strong className="text-fg">Vercel:</strong> hosting</p>
              <p><strong className="text-fg">Neon:</strong> database hosting</p>
              <p><strong className="text-fg">Zoho:</strong> email</p>
            </div>
            <p className="small mt-3">Each of these has its own privacy policy. Where they are outside the EU, the safeguards are described in our Privacy Policy.</p>
          </div>
        </div>

        <div>
          <h2 className="h4">Data retention</h2>
          <p className="mt-3 max-w-[70ch] text-fg-secondary">
            We keep your data only as long as needed. When you delete your account, your profile and projects are erased immediately and you are deleted from our sign-in provider; there is no grace period. Some records are kept for the periods listed in our Privacy Policy, for example accounting records for up to 7 years, without the link to you.
          </p>
        </div>

        <div>
          <h2 className="h4">Additional resources</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/privacy" className="btn btn-soft">Privacy Policy</Link>
            <Link href="/cookies" className="btn btn-soft">Cookie Policy</Link>
            <Link href="/data-retention" className="btn btn-soft">Data Retention</Link>
            <Link href="/terms" className="btn btn-soft">Terms of Service</Link>
            <Link href="/settings" className="btn btn-soft">Manage Account</Link>
          </div>
        </div>

        <p className="text-fg-secondary">
          For privacy-related questions or to exercise your rights, contact us at{" "}
          <a href={`mailto:${COMPANY.privacyEmail}`} className="link-inline">{COMPANY.privacyEmail}</a>.
        </p>
      </div>
      </article>
    </main>
  );
}
