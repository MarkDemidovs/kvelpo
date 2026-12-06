import LegalPageShell from "~/app/_components/LegalPageShell";
import type { Metadata } from "next";
import Link from "next/link";
import { AUTHORITIES, COMPANY, companyIdentityLine } from "~/lib/company";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How kvelpo collects, uses, and protects your personal data.",
  alternates: { canonical: "/privacy", languages: { lv: "/lv/privacy", en: "/privacy" } },
};

const h2 = "text-xl font-semibold text-fg mb-4";
const h3 = "font-semibold text-fg mb-2";
const th = "px-3 py-2 text-left font-semibold text-fg";
const td = "px-3 py-2 align-top";

const purposes: Array<[string, string, string]> = [
  ["Creating and running your account, profile, projects, applications and messages", "Contract (Art. 6(1)(b) GDPR)", "Account, profile, project, application, message data"],
  ["Taking payments, managing Pro subscriptions and Boosts, handling withdrawals and refunds", "Contract (Art. 6(1)(b))", "Plan and billing details, Stripe identifiers, Boost and withdrawal records"],
  ["Keeping accounting records for payments", "Legal obligation (Art. 6(1)(c))", "Boost and withdrawal records, Stripe payment records"],
  ["Keeping the platform secure, preventing fraud and abuse", "Legitimate interests (Art. 6(1)(f)): protecting users and the service", "Account and technical data"],
  ["Reviewing reports and moderating content, including illegal content", "Legal obligation (Art. 6(1)(c), Digital Services Act) and legitimate interests (Art. 6(1)(f))", "Reports, warnings, suspensions, moderation log"],
  ["Running team chats: who is in each chat and how they joined, access levels (owner, admin, member), invites and join requests, the chat's name and description, and your own mute and notification settings", "Contract (Art. 6(1)(b))", "Team membership, invites, chat settings, your chat preferences"],
  ["Showing your teammates when you are online in Messages", "Legitimate interests (Art. 6(1)(f)): letting a team see who is around. Browse privately hides it", "The time you last had Messages open"],
  ["Showing project owners who viewed their projects (project view insights)", "Legitimate interests (Art. 6(1)(f)): owners wanting to know who is interested. You can object, and Browse privately hides your name", "Project views"],
  ["Ordering projects in Explore, including Boosts and priority for Pro", "Contract (Art. 6(1)(b)) for paid placements, legitimate interests (Art. 6(1)(f)) for the rest", "Project, plan and Boost data"],
  ["In-app notifications and the weekly summary for project owners", "Contract (Art. 6(1)(b)) for notifications about your applications and projects, legitimate interests (Art. 6(1)(f)) for the weekly summary", "Notifications, views, applications"],
  ["Sending you purchase confirmations and moderation notices by email", "Contract (Art. 6(1)(b)) and legal obligation (Art. 6(1)(c))", "Your email address, purchase and moderation details"],
  ["Answering your support messages", "Contract (Art. 6(1)(b)) or legitimate interests (Art. 6(1)(f))", "Name, email address, message"],
  ["Checking that you meet our age rules (16+ to use, 18+ or a parent's permission to pay) and protecting people under 18", "Legal obligation and legitimate interests (Art. 6(1)(c) and (f)): protecting minors", "Your age confirmation"],
  ["Recording that you accepted the Terms and Privacy Policy", "Contract (Art. 6(1)(b)) and legitimate interests (Art. 6(1)(f)): proving what you agreed to", "Versions accepted and the date"],
  ["Counting page views to see how the service is used", "No personal data is stored. Anonymous counts only", "Daily page-view totals"],
  ["Optional cookies", "Consent (Art. 6(1)(a)). We currently use no optional cookies", "None"],
];

export default function PrivacyPage() {
  return (
    <LegalPageShell title="Privacy Policy" lang="en" alternateHref="/lv/privacy">
          <section>
            <h2 className={h2}>Last Updated: December 6, 2026</h2>
            <p className="text-sm">
              This Privacy Policy explains how kvelpo (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) collects, uses, and protects your personal information. It follows the General Data Protection Regulation (GDPR) and Latvian data protection law.
            </p>
          </section>

          <section>
            <h2 className={h2}>1. Data Controller</h2>
            <p className="text-sm">
              <strong>{companyIdentityLine("en")}</strong>, registered in Latvia at {COMPANY.address}, operates kvelpo and is the data controller responsible for your personal information.
              For privacy-related inquiries, please contact us at {COMPANY.privacyEmail}.
            </p>
          </section>

          <section>
            <h2 className={h2}>2. Information We Collect</h2>
            <div className="space-y-4 text-sm">
              <div>
                <h3 className={h3}>2.1 Account Information</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Email address, name, profile picture and sign-in method, held by our sign-in provider Clerk (see Section 4)</li>
                  <li>Profile information you add on kvelpo and that we store in our own database: bio, skills, links, and work experience (job titles, organizations, locations, dates, and descriptions you add)</li>
                  <li>Membership and subscription details: your plan, billing period dates, and your Stripe customer and subscription identifiers</li>
                  <li>A record of each Boost you buy (the project, amount, and date), and of any withdrawal from a Pro subscription. Your card details are handled by Stripe and never reach us</li>
                  <li>Your privacy settings, such as whether you browse privately</li>
                  <li>Your age confirmation: that you are 16 or older, and whether you are 18 or older. We do not collect your date of birth</li>
                  <li>Messages you send us through the support form (your name, email address, topic, and message)</li>
                </ul>
              </div>
              <div>
                <h3 className={h3}>2.2 Project Information</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Project names, descriptions, categories, and tags, including drafts that only you can see</li>
                  <li>Role requirements and applications</li>
                  <li>Project collaboration data</li>
                </ul>
              </div>
              <div>
                <h3 className={h3}>2.3 Messages and Activity</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Messages you send in project team chats and direct messages you send to other members</li>
                  <li>Team chat details: which team chats you are in, when and how you joined (application, invite or invite link), your access level, whether you left or were removed, invites and requests to join, and each chat&apos;s name and description. Your own chat settings: mute, which messages to be told about, and the last message you read</li>
                  <li>When you last had Messages open (one time, overwritten each time), to show your teammates that you are online</li>
                  <li>Project views: when you are signed in and open another person&apos;s public project, we record one entry per project per day, containing the project, your account, the date, your first listed skill, and whether you were browsing privately. We do not record views by signed-out visitors, and we do not record owners viewing their own projects. This is on by default for everyone</li>
                  <li>In-app notifications about applications, decisions on your applications, and a weekly summary for project owners</li>
                  <li>Anonymous page-view counts: each time a page is opened we add one to a daily counter for that page and, if there was one, the website the visitor came from. The counter is not linked to you: we do not store your IP address, your account, a cookie, or your browser details with it. Visitors who send Do Not Track or Global Privacy Control are not counted, and neither are the admin pages</li>
                </ul>
              </div>
              <div>
                <h3 className={h3}>2.4 Safety and Moderation Information</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Reports you submit about projects or profiles, and reports other users submit about your projects or profile. Anyone can report content without signing in; if you give an email address in a report we use it only to confirm we received it and to tell you the outcome, and we delete it once the report is resolved</li>
                  <li>Warnings sent to you and whether your account is suspended, with the reason</li>
                  <li>A record of moderation actions taken on your account or content (what was done, when, by which kvelpo team member, and why)</li>
                </ul>
              </div>
              <div>
                <h3 className={h3}>2.5 Technical Information</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>When you visit, our hosting provider processes your IP address and browser details to deliver the site and keeps short-lived technical request logs. We do not store your IP address or device details in our database. The one exception: when a signed-out visitor sends a support message or a report, we keep a salted one-way hash of the IP address (it cannot be turned back into the address) with it, only to limit how many one person can send per day</li>
                  <li>Cookies and similar technologies (see our Cookie Policy)</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className={h2}>3. Why We Use Your Information, and the Legal Basis</h2>
            <p className="mb-4 text-sm">Each purpose has its own legal basis under Article 6 of the GDPR:</p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-dark-subtle">
                    <th className={th}>Purpose</th>
                    <th className={th}>Legal basis</th>
                    <th className={th}>Data</th>
                  </tr>
                </thead>
                <tbody>
                  {purposes.map(([purpose, basis, data]) => (
                    <tr key={purpose} className="border-b border-dark-subtle">
                      <td className={td}>{purpose}</td>
                      <td className={td}>{basis}</td>
                      <td className={td}>{data}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <p>
                <strong>Project view insights.</strong> We rely on legitimate interests: project owners reasonably want to know who is interested in their project so they can get in touch, and we only record what is needed (the project, the day, and who or, if you browse privately, just your first skill). You have the right to object (Section 8). If you switch on <strong>Browse privately</strong> in Settings, owners never see your name or profile link. It is off by default, except for accounts of people who told us they are under 18, where it is on. It applies to views recorded after you turn it on.
              </p>
              <p>
                <strong>Consent.</strong> We do not currently rely on consent for any processing. If we ever add optional cookies or similar, we will ask first, and you can withdraw consent at any time on the <Link href="/consent" className="text-accent-blue hover:underline">Privacy choices page</Link> as easily as you gave it. Withdrawing does not affect the lawfulness of processing before you withdrew.
              </p>
            </div>
          </section>

          <section>
            <h2 className={h2}>4. Who We Share Data With</h2>
            <div className="space-y-4 text-sm">
              <p>We share your data only with the service providers that help us run kvelpo (our processors), and we do not sell it:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>Clerk, Inc.</strong> (USA): sign-in and account management. Clerk stores your account and sign-in data (email address, name, profile picture, sign-in method). Your bio, skills, links and work experience are stored in our own database, not in Clerk. When you delete your account we also delete you in Clerk.</li>
                <li><strong>Stripe</strong> (Stripe Payments Europe, Ltd. in Ireland and Stripe, Inc. in the USA): payments for Pro subscriptions and Boosts, refunds and receipts. Stripe also uses some data for its own purposes, such as fraud prevention and meeting legal duties, and in that respect acts as an independent controller. See <a href="https://stripe.com/privacy" className="text-accent-blue hover:underline" target="_blank" rel="noreferrer">Stripe&apos;s privacy policy</a>.</li>
                <li><strong>Vercel, Inc.</strong> (USA): hosting. Our application runs in Frankfurt, Germany (EU); static files are delivered through Vercel&apos;s global network.</li>
                <li><strong>Neon, Inc.</strong> (USA): database hosting. Our database runs on Amazon Web Services in the US East (N. Virginia) region.</li>
                <li><strong>Zoho</strong>: our email. Zoho hosts our email addresses (for example {COMPANY.privacyEmail}), so it handles emails you send us and the emails we send you, such as purchase confirmations and moderation notices.</li>
              </ul>
              <p>Support messages you send through the support form are stored in our database and read by our team in an admin inbox. We do not pass them on to a separate helpdesk provider.</p>
              <p>We may also disclose data where the law requires it, for example to a court or authority.</p>
              <div>
                <h3 className={h3}>Information other kvelpo users can see</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Your public profile, and the projects you make public, are visible to other members and to visitors.</li>
                  <li>Owners of a project you viewed can see that someone viewed it. If the owner is on Pro, they also see your name and the date. If you switched on <strong>Browse privately</strong> in Settings, they see only your first listed skill (for example &quot;Someone with design skills&quot;) and no name or profile link.</li>
                  <li>Direct messages are visible only to you and the person you are writing with. Team chat messages are visible to the members of that project.</li>
                  <li>Members of a team chat see each other&apos;s name, project role, access level, when and how each person joined, and whether they are online. With <strong>Browse privately</strong> on, you never show as online. Your bio and skills appear there only if your profile is public.</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className={h2}>5. How Explore Is Ordered</h2>
            <p className="text-sm">
              Projects are ordered in Explore using paid Boosts first, then the first 30 days of projects posted by Pro members, then the order you choose (newest first by default). Your account type is therefore used to order what you see and what others see of you. We do not make decisions about people that have legal or similarly significant effects by automated means. See the <Link href="/terms#explore-ordering" className="text-accent-blue hover:underline">Terms</Link> for details.
            </p>
          </section>

          <section>
            <h2 className={h2}>6. International Data Transfers</h2>
            <div className="space-y-3 text-sm">
              <p>Some of our providers are in the United States, so your data can be transferred outside the European Economic Area (EEA). We make sure the transfer is protected:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Clerk, Stripe and Vercel</strong> rely on the EU-US Data Privacy Framework, with the European Commission&apos;s Standard Contractual Clauses as a backup where they offer them (Stripe and Vercel do).</li>
                <li><strong>Neon</strong> (database, US East) is covered by Standard Contractual Clauses in its data processing agreement with us.</li>
                <li><strong>Vercel</strong> runs our application in Frankfurt, Germany, so requests are processed inside the EU.</li>
              </ul>
              <p>You can ask us for a copy of the safeguards at {COMPANY.privacyEmail}.</p>
            </div>
          </section>

          <section>
            <h2 className={h2}>7. Data Retention</h2>
            <div className="space-y-3 text-sm">
              <p>We retain your personal information only as long as necessary for the purposes outlined in this policy:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Account and Profile Data:</strong> Retained while your account is active</li>
                <li><strong>Project Data:</strong> Retained until you delete the project or your account</li>
                <li><strong>Project Team Chat Messages and Applications:</strong> Anonymized (disassociated from your identity) immediately when your account is deleted, rather than deleted outright, so the other party&apos;s conversation or application history stays intact</li>
                <li><strong>Team Chat Membership, Invites and Chat Settings:</strong> Kept while the project exists and deleted with it. Invites and join requests are deleted once they are answered or cancelled. When you delete your account, your chat settings, invites and online time are deleted, and your membership record is disassociated from your identity</li>
                <li><strong>Online Time:</strong> Only the latest time is kept, overwritten each time you open Messages, and deleted when you delete your account</li>
                <li><strong>Direct Messages:</strong> Deleted, for both people, when either person deletes their account. You can also ask us to delete a conversation at {COMPANY.privacyEmail}</li>
                <li><strong>Project Views:</strong> Kept while the project exists. Views you made are deleted when you delete your account, and views of a project are deleted with the project</li>
                <li><strong>Notifications:</strong> Deleted automatically 6 months after they were created, or when you delete your account</li>
                <li><strong>Support Messages:</strong> Deleted automatically 12 months after you sent them, or when you delete your account</li>
                <li><strong>Reports:</strong> Deleted 12 months after they are resolved. The optional email address in a report is deleted as soon as it is resolved</li>
                <li><strong>Moderation Log:</strong> Kept for up to 3 years to show what was done and why, and disassociated from your identity when you delete your account</li>
                <li><strong>Technical Request Logs:</strong> Held by our hosting provider for a short period (from about an hour to a few days, depending on the plan). We do not keep IP addresses or device details in our database, apart from the salted hash described in Section 2.5, which is deleted with the support message or report it belongs to</li>
                <li><strong>Anonymous Page-View Counts:</strong> Kept as daily totals. They contain no personal data</li>
                <li><strong>Boost and Withdrawal Records:</strong> Kept for accounting, for up to 7 years. When you delete your account they are disconnected from your identity</li>
                <li><strong>Consent and Age Records:</strong> Deleted immediately when your account is deleted</li>
                <li><strong>Payment Data:</strong> Held by our payment processor, Stripe, as required by financial regulations (typically 7 years); we do not store your card details ourselves</li>
              </ul>
              <p>Deleting your account permanently and immediately erases your profile and projects and deletes you from our authentication provider. There is no grace period, and this cannot be undone. Backups made by our database provider age out on their normal schedule.</p>
            </div>
          </section>

          <section>
            <h2 className={h2}>8. Your Rights</h2>
            <div className="space-y-3 text-sm">
              <p>Under the GDPR, you have the following rights:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Right to Access:</strong> Request a copy of your personal data</li>
                <li><strong>Right to Rectification:</strong> Request correction of inaccurate data</li>
                <li><strong>Right to Erasure:</strong> Request deletion of your personal data</li>
                <li><strong>Right to Portability:</strong> Request transfer of your data</li>
                <li><strong>Right to Restrict Processing:</strong> Limit how we use your data</li>
                <li><strong>Right to Object:</strong> Object to processing based on legitimate interests, including project view insights</li>
                <li><strong>Right to Withdraw Consent:</strong> Where we rely on your consent, you can withdraw it at any time</li>
              </ul>
              <p className="mt-4">You can exercise these rights through your profile settings or by contacting {COMPANY.privacyEmail}. We answer within one month. You can switch on <strong>Browse privately</strong> in Settings at any time to stop owners from seeing your name when you view their projects.</p>
              <p><strong>Right to complain.</strong> If you think we are handling your data unlawfully, you can complain to the supervisory authority in Latvia: <a href={AUTHORITIES.dataProtection.url} className="text-accent-blue hover:underline" target="_blank" rel="noreferrer">{AUTHORITIES.dataProtection.name}</a>, {AUTHORITIES.dataProtection.url.replace("https://", "")}. You can also complain to the authority in the EU country where you live or work.</p>
            </div>
          </section>

          <section>
            <h2 className={h2}>9. Cookies and Tracking</h2>
            <div className="space-y-3 text-sm">
              <p>We use cookies and similar technologies for:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Authentication and session management</li>
                <li>Remembering your preferences, such as theme and language</li>
              </ul>
              <p>We do not use analytics, advertising, or tracking cookies. We count page views anonymously on our own servers, without cookies or browser storage (see Section 2.3). See our <Link href="/cookies" className="text-accent-blue hover:underline">Cookie Policy</Link> for the full list.</p>
            </div>
          </section>

          <section>
            <h2 className={h2}>10. Data Security</h2>
            <p className="text-sm">
              We use technical and organizational measures to protect your personal data, including encrypted connections, secure sign-in handled by Clerk, and access controls limiting who on our team can see personal data.
              No method of transmission over the internet is 100% secure. If a personal data breach puts your rights at risk, we notify the Data State Inspectorate within 72 hours and tell you without undue delay.
            </p>
          </section>

          <section>
            <h2 className={h2}>11. Children&apos;s Privacy</h2>
            <p className="text-sm">
              Our service is not intended for children under 16. When you first sign in you confirm that you are 16 or older. We do not knowingly collect personal information from children under 16.
              If we become aware of such collection, we will delete it. People under 18 have Browse privately switched on by default and need a parent&apos;s or guardian&apos;s permission to buy anything.
            </p>
          </section>

          <section>
            <h2 className={h2}>12. Changes to This Policy</h2>
            <p className="text-sm">
              We may update this privacy policy from time to time. We will notify you of material changes in the app or by email, and by updating the &quot;Last Updated&quot; date on this page.
            </p>
          </section>

          <section>
            <h2 className={h2}>13. Contact Information</h2>
            <p className="text-sm">
              For any privacy-related questions or to exercise your rights, please contact us at:
            </p>
            <div className="mt-4 p-4 bg-dark-tertiary rounded-lg">
              <p className="text-sm"><strong>Company:</strong> {COMPANY.name}</p>
              {COMPANY.registrationNumber ? <p className="text-sm"><strong>Registration number:</strong> {COMPANY.registrationNumber}</p> : null}
              <p className="text-sm"><strong>Email:</strong> {COMPANY.privacyEmail}</p>
              <p className="text-sm"><strong>Address:</strong> {COMPANY.address}</p>
            </div>
          </section>
    </LegalPageShell>
  );
}
