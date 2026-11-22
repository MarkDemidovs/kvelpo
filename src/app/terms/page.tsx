import Link from "next/link";
import LegalPageShell from "~/app/_components/LegalPageShell";
import ModelWithdrawalForm from "~/app/_components/ModelWithdrawalForm";
import type { Metadata } from "next";
import { AUTHORITIES, COMPANY, companyIdentityLine } from "~/lib/company";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms that govern your use of kvelpo.",
  alternates: { canonical: "/terms", languages: { lv: "/lv/terms", en: "/terms" } },
};

const h2 = "text-xl font-semibold text-fg mb-4";
const h3 = "font-semibold text-fg mb-2";

export default function TermsPage() {
  return (
    <LegalPageShell title="Terms of Service" lang="en" alternateHref="/lv/terms">
          <section>
            <h2 className={h2}>Last Updated: November 22, 2026</h2>
            <p className="text-sm">
              These Terms of Service (&quot;Terms&quot;) govern your use of the kvelpo platform (&quot;Service&quot;, &quot;Platform&quot; or &quot;App&quot;), operated by {companyIdentityLine("en")}, a company registered in Latvia, with its legal address at {COMPANY.address} (&quot;kvelpo&quot;, &quot;we&quot;, &quot;us&quot;).
              By accessing or using kvelpo, you agree to be bound by these Terms. If you disagree with any part of these Terms, you may not use the Service.
            </p>
          </section>

          <section>
            <h2 className={h2}>1. Acceptance of Terms and Age</h2>
            <div className="space-y-3 text-sm">
              <p>By creating an account or using kvelpo, you acknowledge that you have read, understood, and agree to be bound by these Terms.</p>
              <p>You must be at least 16 years old to use this Service. When you first sign in you confirm that you are 16 or older and tell us whether you are 18 or older.</p>
              <p>To buy Pro or a Boost you must be at least 18, or have your parent&apos;s or guardian&apos;s permission. You confirm this with a tick box before every purchase.</p>
              <p>If you tell us you are under 18, &quot;Browse privately&quot; (Section 7.5) is switched on for your account by default.</p>
            </div>
          </section>

          <section>
            <h2 className={h2}>2. Account Responsibilities</h2>
            <div className="space-y-3 text-sm">
              <p>You are responsible for:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Maintaining the confidentiality of your account credentials</li>
                <li>All activities that occur under your account</li>
                <li>Notifying us immediately of any unauthorized use of your account</li>
                <li>Ensuring that the information you provide is accurate and complete</li>
              </ul>
              <p className="mt-4">We may suspend or terminate accounts as described in Section 8.</p>
            </div>
          </section>

          <section>
            <h2 className={h2}>3. Acceptable Use</h2>
            <div className="space-y-4 text-sm">
              <p>You agree to use the Service only for lawful purposes and in accordance with these Terms.</p>

              <div>
                <h3 className={h3}>Permitted Activities:</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Create and manage projects for legitimate collaboration purposes</li>
                  <li>Apply for project roles that match your skills and interests</li>
                  <li>Communicate professionally with other users</li>
                  <li>Provide accurate information in your profile and project descriptions</li>
                </ul>
              </div>

              <div>
                <h3 className={h3}>Prohibited Activities:</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Using the Service for any illegal or unauthorized purpose</li>
                  <li>Creating projects or content that is illegal, harmful, threatening, abusive, or discriminatory</li>
                  <li>Impersonating any person or entity or misrepresenting your affiliation</li>
                  <li>Engaging in fraud, spam, or deceptive practices</li>
                  <li>Attempting to gain unauthorized access to the Service or other users&apos; accounts</li>
                  <li>Interfering with or disrupting the Service or servers</li>
                  <li>Using the Service to distribute malware or malicious code</li>
                  <li>Sending spam, unsolicited promotions, or harassing or abusive messages, including direct messages and team chat messages</li>
                  <li>Contacting or targeting someone you know or suspect is under 18 in a sexual, exploitative, or otherwise inappropriate way</li>
                  <li>Trying to identify people who chose to browse privately, or using information from project view insights for anything other than getting in touch about the project</li>
                  <li>Violating any applicable laws or regulations</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className={h2}>4. User Content and Messages</h2>
            <div className="space-y-3 text-sm">
              <p>You retain ownership of any content you post on kvelpo, but you grant us the following rights:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>A worldwide, non-exclusive, royalty-free license to use, display, and distribute your content for the purpose of providing the Service</li>
                <li>The right to modify, adapt, and create derivative works from your content as necessary for technical operations</li>
              </ul>
              <p className="mt-4">You represent and warrant that you own all rights to your content or have the necessary permissions to grant these licenses.</p>
              <p className="mt-4"><strong>Messages.</strong> Each project has a team chat for the people on its team, and any two members can send each other direct messages. Direct messages are visible only to the two people in the conversation. We do not read them as a matter of course, but we may access them where needed to keep the Service secure, to investigate abuse you report to us, or to comply with the law. If either person deletes their account, the conversation is deleted for both. To protect people under 18, a new direct message between someone under 18 and someone who is not can only start once the two of them are on the same project team.</p>
            </div>
          </section>

          <section id="moderation">
            <h2 className={h2}>5. Moderation and Reporting</h2>
            <div className="space-y-4 text-sm">
              <div>
                <h3 className={h3}>5.1 What we act on</h3>
                <p>Content and conduct that break Section 3, or that are illegal. The kvelpo team may review reported content, or content we otherwise become aware of, and may edit, hide, or remove projects and other content, warn you, or suspend your account.</p>
              </div>
              <div>
                <h3 className={h3}>5.2 Who decides</h3>
                <p>Moderation decisions are made by members of the kvelpo team. We do not use automated systems to decide whether to remove content or suspend an account. Reports are looked at by a person.</p>
              </div>
              <div>
                <h3 className={h3}>5.3 Reporting illegal or harmful content</h3>
                <p>Anyone, including people who are not signed in, can report a project or a profile with the Report button, and can report anything else, such as a message, by writing to {COMPANY.legalEmail}. Please say what the content is and why you think it is illegal or breaks these Terms. We confirm that we received your report (on screen, with a notification if you are signed in, and by email if you give an address) and tell you when we have reviewed it. Reports involving minors are handled first.</p>
              </div>
              <div>
                <h3 className={h3}>5.4 Telling you why</h3>
                <p>When we edit, hide, or remove your content, or warn or suspend you, we tell you what we did and why, in the app and by email (a suspended person cannot sign in to read it in the app).</p>
              </div>
              <div>
                <h3 className={h3}>5.5 How to appeal</h3>
                <p>If you think a decision was wrong, you can appeal within 6 months of being told about it. Contact us through the <Link href="/support" className="text-accent-blue hover:underline">support page</Link> or at {COMPANY.legalEmail}, say which decision you mean and why you disagree. Your appeal is reviewed by a member of the team, where possible someone who was not involved in the first decision. We aim to answer within 14 days and will tell you the outcome and the reasons. If we were wrong, we undo the decision (for example, restore the content or lift the suspension).</p>
              </div>
              <div>
                <h3 className={h3}>5.6 Contact points</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li><strong>For authorities</strong> (including under the EU Digital Services Act): {COMPANY.legalEmail}</li>
                  <li><strong>For users:</strong> the <Link href="/support" className="text-accent-blue hover:underline">support page</Link> and its contact form, or {COMPANY.legalEmail}</li>
                  <li><strong>Languages:</strong> Latvian and English</li>
                </ul>
              </div>
            </div>
          </section>

          <section id="explore-ordering">
            <h2 className={h2}>6. How Explore Is Ordered</h2>
            <div className="space-y-3 text-sm">
              <p>Projects in Explore and search are ordered in this way, from the top:</p>
              <ol className="list-decimal pl-5 space-y-1">
                <li><strong>Boosted projects.</strong> A project whose owner paid for a Boost is shown first while the Boost lasts, with a &quot;Sponsored&quot; label because the placement was paid for.</li>
                <li><strong>Priority for Pro.</strong> Projects posted by Pro members are shown next, during their first 30 days after posting.</li>
                <li><strong>Everything else</strong>, in the order you choose: newest first by default, oldest first, or by number of open roles.</li>
              </ol>
              <p>Search and the category filter narrow what is shown; they do not change the order above. Within each group the order is by the option you chose, so recency is the main factor for everyone else. We do not make decisions about people that have legal or similarly significant effects by automated means.</p>
            </div>
          </section>

          <section>
            <h2 className={h2}>7. Paid Services and Subscriptions</h2>
            <div className="space-y-4 text-sm">
              <div>
                <h3 className={h3}>7.1 Plans and Boosts</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li><strong>Free:</strong> up to 2 active projects, applying to any project, a public profile, and a count of how many people viewed your projects.</li>
                  <li><strong>Pro:</strong> &euro;8 per month or &euro;72 per year. Includes unlimited projects, seeing who viewed your projects (subject to Section 7.5), a &quot;Pro&quot; badge next to your name, priority support, filtering by skill and role, and priority placement of your projects in Explore during their first 30 days (Section 6). The Pro badge only shows that you have a paid plan. It does not mean kvelpo has checked who you are.</li>
                  <li><strong>Boost:</strong> a one-time payment for one project: &euro;4 for 7 days or &euro;7 for 14 days. During that time the project is shown at the top of Explore and search with a &quot;Sponsored&quot; label. Boosting a project that is already boosted adds the new days after the current period ends. Only public projects can be boosted.</li>
                </ul>
                <p className="mt-3">We do not promise any number of views, applications, or teammates from Pro or a Boost. Features and prices can change; the plans page shows what is current.</p>
              </div>

              <div>
                <h3 className={h3}>7.2 Prices and Taxes</h3>
                <p>Prices are in euros and include VAT where it applies. The total you see before you pay is the total you pay.</p>
              </div>

              <div>
                <h3 className={h3}>7.3 Billing, Renewal and Cancellation</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Pro renews automatically every month or year, at the price in force at the time, until you cancel. Before you pay we show you the price, the renewal period and how to cancel.</li>
                  <li>You can cancel at any time under Membership, then Manage billing. Cancellation takes effect at the end of the period you have already paid for, and you keep Pro until then.</li>
                  <li>If you switch between monthly and yearly billing, the difference is calculated proportionally.</li>
                  <li>If we change the price of a plan, we will tell you before it takes effect. The new price applies from your next renewal, and you can cancel before then.</li>
                  <li>Deleting your account cancels your subscription immediately. The unused part of the paid period is not refunded unless the law requires it, or Section 7.4 or Section 8 applies.</li>
                  <li>After each purchase you get a confirmation of what you bought, the price, and how to withdraw.</li>
                </ul>
              </div>

              <div id="withdrawal">
                <h3 className={h3}>7.4 Right of Withdrawal and Refunds</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>If you are a consumer in the EU or EEA, you have the right to withdraw from a purchase within 14 days without giving a reason.</li>
                  <li><strong>The withdrawal button.</strong> For Pro, the Membership page always shows a &quot;Withdraw from contract&quot; button. During the 14 days after you buy Pro, pressing it ends your Pro subscription immediately and refunds the part of your payment for the time you did not use. This is different from cancelling in the billing portal, which only stops the next renewal.</li>
                  <li>When you buy Pro, you ask us to start providing it immediately. If you withdraw within the 14 days, you pay for the service provided until then, proportionally, and we refund the rest.</li>
                  <li><strong>Boost.</strong> A Boost starts as soon as you pay. Before paying you tick a box confirming that you ask us to start it immediately and that you lose your right of withdrawal once the Boost has been fully delivered. Until it has been fully delivered you can still withdraw and pay only for the time already provided; contact us through the support page or at {COMPANY.legalEmail}.</li>
                  <li>You can also use the model withdrawal form below, or write to us in any other clear way, for example by email.</li>
                  <li>Apart from that, payments are not refundable, except where the law requires it or where we decide to, for example if a Boost did not take effect because of an error on our side.</li>
                  <li>If a boosted project is deleted, made private, or removed under Section 5 while a Boost is running, the rest of the Boost is not refunded, unless we removed it in error.</li>
                </ul>
              </div>

              <div id="project-views">
                <h3 className={h3}>7.5 Project View Insights</h3>
                <p>When a signed-in person opens someone else&apos;s public project, we record that visit. This is on for everyone by default. Every project owner sees how many people viewed their project. Owners on Pro also see who viewed it. A person who has switched on &quot;Browse privately&quot; in Settings is shown to the owner only as someone with their first listed skill, for example &quot;Someone with design skills&quot;, and not by name. Browse privately is off by default, except for accounts of people who told us they are under 18, where it is on. See our Privacy Policy for the legal basis and your right to object.</p>
              </div>

              <p>Payment processing is provided by Stripe, subject to their terms and conditions. We never see or store your card details.</p>
            </div>
          </section>

          <section>
            <h2 className={h2}>8. Termination</h2>
            <div className="space-y-3 text-sm">
              <p>You can stop using kvelpo and delete your account at any time in Settings.</p>
              <p>We may suspend or terminate your access:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>if you break these Terms (we may first send you a warning in the app; serious or repeated breaches can lead to suspension without one);</li>
                <li>where we have to by law, or because of an order from a court or authority, or to deal with a security risk; or</li>
                <li>for any other reason, by giving you reasonable notice, which will be at least 14 days.</li>
              </ul>
              <p>A suspension (a &quot;ban&quot;) signs you out, stops you signing in, and hides your profile and projects from other users. We may lift a suspension at our discretion. You can appeal as described in Section 5.5.</p>
              <p>If we end or suspend your account and you did not break these Terms, we refund the unused part of any Pro subscription or Boost you paid for.</p>
              <p>When your access ends, your right to use the Service ends. Provisions that by their nature should survive termination survive, including ownership provisions, warranty disclaimers, and limitations of liability.</p>
            </div>
          </section>

          <section>
            <h2 className={h2}>9. Intellectual Property</h2>
            <div className="space-y-3 text-sm">
              <p>The Service and its original content, features, and functionality are owned by kvelpo and are protected by international copyright, trademark, and other intellectual property laws.</p>
              <p>You may not modify, reproduce, distribute, create derivative works of, publicly display, or perform any part of the Service without our prior written consent.</p>
            </div>
          </section>

          <section>
            <h2 className={h2}>10. Privacy and Data Protection</h2>
            <p className="text-sm">
              Your use of the Service is also governed by our Privacy Policy, which explains how we collect, use, and protect your personal information.
              Please read it. It describes the processing we do and the rights you have.
            </p>
          </section>

          <section>
            <h2 className={h2}>11. Disclaimers</h2>
            <div className="space-y-3 text-sm">
              <p>The Service is provided &quot;as is&quot; and &quot;as available&quot;. To the extent the law allows, we give no warranty that:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>The Service will function uninterrupted, secure, or available at any particular time or location</li>
                <li>Any errors or defects will be corrected</li>
                <li>The Service is free of viruses or other harmful components</li>
              </ul>
              <p>This does not affect any rights you have by law as a consumer.</p>
            </div>
          </section>

          <section>
            <h2 className={h2}>12. Limitation of Liability</h2>
            <div className="space-y-3 text-sm">
              <p><strong>Nothing in these Terms limits liability for intent, gross negligence, or rights that consumers have by law.</strong></p>
              <p>Subject to that, and to the maximum extent permitted by law, kvelpo is not liable for indirect, incidental, special, consequential, or punitive damages, including loss of profits, data, use, goodwill, or other intangible losses, resulting from:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Your access to or use of, or inability to access or use, the Service</li>
                <li>Any conduct or content of any third party on the Service</li>
                <li>Any content obtained from the Service</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className={h2}>13. Indemnification</h2>
            <p className="text-sm">
              If you use kvelpo for business purposes (not as a consumer), you agree to indemnify and hold harmless kvelpo from claims, damages, and reasonable costs (including legal fees) that result from content you posted in breach of the law or these Terms, or from your breach of these Terms. If you are a consumer, you are responsible only as far as the law provides.
            </p>
          </section>

          <section>
            <h2 className={h2}>14. Governing Law and Your Rights as a Consumer</h2>
            <p className="text-sm">
              These Terms are governed by the laws of Latvia, without regard to its conflict of law provisions. Disputes are resolved in the courts of Latvia. <strong>If you are a consumer, you keep the protections of the law of the country where you live, and you can bring claims in the courts of your country.</strong>
            </p>
          </section>

          <section>
            <h2 className={h2}>15. Complaints and Dispute Resolution</h2>
            <div className="space-y-3 text-sm">
              <p>If something goes wrong, please contact us first through the <Link href="/support" className="text-accent-blue hover:underline">support page</Link> or at {COMPANY.legalEmail}, and we will try to solve it.</p>
              <p>If you are a consumer in Latvia and we cannot agree, you can turn to the <a href={AUTHORITIES.consumerRights.url} className="text-accent-blue hover:underline" target="_blank" rel="noreferrer">{AUTHORITIES.consumerRights.name}</a>, and to the {AUTHORITIES.disputeCommission.name}, which is part of it. You can also go to court.</p>
            </div>
          </section>

          <section>
            <h2 className={h2}>16. Changes to Terms</h2>
            <p className="text-sm">
              We may change these Terms. For material changes we give you at least 30 days&apos; notice by email or in the app before they take effect, and we post the updated Terms on this page. If you do not agree to the changes, you can cancel your subscription and delete your account before they take effect, and we refund the unused part of any paid period. If you keep using the Service after the changes take effect, you accept the updated Terms.
            </p>
          </section>

          <section>
            <h2 className={h2}>17. Operator and Contact</h2>
            <div className="mt-4 p-4 bg-dark-tertiary rounded-lg">
              <p className="text-sm"><strong>Company:</strong> {COMPANY.name}</p>
              {COMPANY.registrationNumber ? <p className="text-sm"><strong>Registration number:</strong> {COMPANY.registrationNumber}</p> : null}
              {COMPANY.vatNumber ? <p className="text-sm"><strong>VAT number:</strong> {COMPANY.vatNumber}</p> : null}
              <p className="text-sm"><strong>Legal address:</strong> {COMPANY.address}</p>
              <p className="text-sm"><strong>Email:</strong> {COMPANY.legalEmail}</p>
            </div>
          </section>

          <section id="model-withdrawal-form">
            <h2 className={h2}>Annex: Model Withdrawal Form</h2>
            <ModelWithdrawalForm lang="en" />
          </section>
    </LegalPageShell>
  );
}
