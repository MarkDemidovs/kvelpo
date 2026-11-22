import Link from "next/link";
import LegalPageShell from "~/app/_components/LegalPageShell";
import type { Metadata } from "next";
import { COMPANY } from "~/lib/company";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "Which cookies kvelpo uses and why.",
  alternates: { canonical: "/cookies", languages: { lv: "/lv/cookies", en: "/cookies" } },
};

const h2 = "text-xl font-semibold text-fg mb-4";
const th = "px-3 py-2 text-left font-semibold text-fg";
const td = "px-3 py-2 align-top";

// Name, kind, purpose, duration, who sets it, whether consent is needed.
const items: Array<[string, string, string, string, string]> = [
  ["__session, __client_uat (names may carry a suffix)", "Cookie", "Keeps you signed in and tells the site whether you are signed in (Clerk sign-in)", "Session cookie renewed while you are signed in; __client_uat up to 1 year", "Clerk, first party for kvelpo.com"],
  ["__client (and other Clerk cookies on Clerk's own sign-in address)", "Cookie", "Clerk's sign-in security and session handling. Bot protection during sign-up may set a short-lived cookie too (about 30 minutes)", "Up to 1 year", "Clerk"],
  ["kvelpo-lang", "Cookie", "Remembers the language (English or Latvian) you picked. Only set if you click the language switch", "1 year", "kvelpo, first party"],
  ["app-consent-status", "Cookie (old)", "Remembered an earlier cookie banner choice. We no longer set or read it", "Expires by itself, up to 1 year after it was set", "kvelpo, first party"],
  ["kvelpo-theme", "Local storage", "Remembers your light, dark or system theme. Stays on your device and is not sent to us", "Until you clear your browser data", "kvelpo, first party"],
  ["kvelpo-hide-how-it-works", "Local storage", "Remembers that you hid the “how it works” tips. Stays on your device and is not sent to us", "Until you clear your browser data", "kvelpo, first party"],
  ["Stripe checkout cookies", "Cookie", "Payment security and fraud prevention. These are set by Stripe on its own checkout pages (checkout.stripe.com), not on kvelpo.com, and only when you go to pay", "Set by Stripe", "Stripe, third party"],
];

export default function CookiesPage() {
  return (
    <LegalPageShell title="Cookie Policy" lang="en" alternateHref="/lv/cookies">
          <section>
            <h2 className={h2}>Last Updated: November 22, 2026</h2>
            <p className="text-sm">
              This Cookie Policy explains how kvelpo uses cookies and similar technologies. It follows the General Data Protection Regulation (GDPR) and the ePrivacy rules.
            </p>
          </section>

          <section>
            <h2 className={h2}>1. We Only Use Essential and Functional Storage</h2>
            <div className="space-y-3 text-sm">
              <p>
                kvelpo only uses cookies and browser storage that are needed to run the site (staying signed in, security) or that you asked for (your theme and language). Because of that we do not need your consent for them, so we do <strong>not</strong> show a cookie banner.
              </p>
              <p>
                We do not use analytics, advertising, or marketing cookies, and we do not use device fingerprinting or cross-site tracking. We count page views anonymously on our own servers, without cookies or browser storage and without storing anything that identifies you (see our <Link href="/privacy" className="text-accent-blue hover:underline">Privacy Policy</Link>). If we ever add optional cookies, we will update this policy, ask for your consent first, show &quot;Reject&quot; as clearly as &quot;Accept&quot;, load nothing optional before you choose, and let you withdraw with one click on the <Link href="/consent" className="text-accent-blue hover:underline">Privacy choices page</Link>.
              </p>
            </div>
          </section>

          <section>
            <h2 className={h2}>2. Every Cookie and Storage Key</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-dark-subtle">
                    <th className={th}>Name</th>
                    <th className={th}>Kind</th>
                    <th className={th}>Purpose</th>
                    <th className={th}>Duration</th>
                    <th className={th}>Set by</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map(([name, kind, purpose, duration, by]) => (
                    <tr key={name} className="border-b border-dark-subtle">
                      <td className={`${td} font-mono text-xs`}>{name}</td>
                      <td className={td}>{kind}</td>
                      <td className={td}>{purpose}</td>
                      <td className={td}>{duration}</td>
                      <td className={td}>{by}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-sm">
              Clerk and Stripe have their own privacy and cookie policies. We do not load any Vercel analytics or tracking product. Our hosting provider, Vercel, may process technical request data to operate the infrastructure.
            </p>
          </section>

          <section>
            <h2 className={h2}>3. Managing Cookies</h2>
            <div className="space-y-3 text-sm">
              <p>You can block or delete cookies in your browser settings, and clear local storage in your browser&apos;s site data settings. Blocking the sign-in cookies means you cannot sign in. You can change the language with the switch in the footer and the theme in Settings.</p>
            </div>
          </section>

          <section>
            <h2 className={h2}>4. Your Rights</h2>
            <div className="space-y-3 text-sm">
              <p>Under the GDPR you can ask for access to, correction or deletion of your data, and object to processing. Where we rely on consent you can withdraw it at any time. You can use the <Link href="/consent" className="text-accent-blue hover:underline">Privacy choices page</Link> or contact {COMPANY.privacyEmail}.</p>
            </div>
          </section>

          <section>
            <h2 className={h2}>5. Updates to This Policy</h2>
            <p className="text-sm">
              We may update this Cookie Policy to reflect changes in our practices, technology, or legal requirements, and will update the &quot;Last Updated&quot; date when we do.
            </p>
          </section>

          <section>
            <h2 className={h2}>6. Contact Information</h2>
            <div className="mt-4 p-4 bg-dark-tertiary rounded-lg">
              <p className="text-sm"><strong>Company:</strong> {COMPANY.name}</p>
              <p className="text-sm"><strong>Email:</strong> {COMPANY.privacyEmail}</p>
              <p className="text-sm"><strong>Address:</strong> {COMPANY.address}</p>
            </div>
          </section>

          <section>
            <h2 className={h2}>7. Additional Resources</h2>
            <div className="flex flex-wrap gap-4">
              <Link href="/privacy" className="btn-secondary !px-4 !py-2 text-sm">
                Privacy Policy
              </Link>
              <Link href="/terms" className="btn-secondary !px-4 !py-2 text-sm">
                Terms of Service
              </Link>
              <Link href="/consent" className="btn-secondary !px-4 !py-2 text-sm">
                Privacy choices
              </Link>
            </div>
          </section>
    </LegalPageShell>
  );
}
