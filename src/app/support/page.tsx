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
  return (
    <main className="wrap flex flex-wrap items-start gap-[clamp(32px,5vw,80px)] pb-28 pt-11">
      <div className="min-w-0 flex-[1_1_400px] max-md:basis-full">
        <h1 className="h1">How can we help?</h1>
        <p className="lead-lg mt-5 max-w-[500px]">Two people build Kvelpo, and your message goes to both of us. We answer by email, usually within a day or two.</p>

        <h2 className="h4 mt-12">Email us</h2>
        <p className="lead mt-2 [overflow-wrap:anywhere]">
          {SUPPORT_EMAILS.map((email) => <a key={email} href={`mailto:${email}`} className="link-inline block w-fit">{email}</a>)}
        </p>

        <h2 className="h4 mt-[34px]">Report something illegal</h2>
        <p className="lead mt-2 max-w-[500px]">Use Report on any project or profile. You don&apos;t need an account. For anything else, such as a message, write to <a href={`mailto:${COMPANY.legalEmail}`} className="link-inline">{COMPANY.legalEmail}</a>.</p>

        <h2 className="h4 mt-[34px]">Disagree with a decision</h2>
        <p className="lead mt-2 max-w-[500px]">See <Link href="/terms#moderation" className="link-inline">how appeals work</Link>.</p>

        <h2 className="h4 mt-[34px]">Withdraw from a purchase</h2>
        <p className="lead mt-2 max-w-[500px]">See <Link href="/withdrawal" className="link-inline">your right of withdrawal</Link>.</p>

        <h2 className="h4 mt-[34px]" id="contact-points">Contact points</h2>
        <p className="lead mt-2 max-w-[500px]">For users: this page and the contact form. For authorities, including under the EU Digital Services Act: <a href={`mailto:${COMPANY.legalEmail}`} className="link-inline">{COMPANY.legalEmail}</a>. Languages: Latvian and English.</p>
      </div>
      <div className="min-w-0 flex-[1.2_1_440px] max-md:basis-full">
        <SupportForm />
      </div>
    </main>
  );
}
