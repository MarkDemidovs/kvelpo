import LegalPageShell from "~/app/_components/LegalPageShell";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Data Retention Policy",
  description: "How long kvelpo keeps your data and what happens when you delete your account.",
  alternates: { canonical: "/data-retention" },
};

export default function DataRetentionPage() {
  return (
    <LegalPageShell title="Data Retention Policy">
          <section>
            <h2 className="text-xl font-semibold text-fg mb-4">Last Updated: December 6, 2026</h2>
            <p className="text-sm">
              This Data Retention Policy explains how long kvelpo retains your personal information and the criteria we use for deletion.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-fg mb-4">1. Data Retention Principles</h2>
            <div className="space-y-3 text-sm">
              <p>We follow these principles for data retention:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Minimization:</strong> We collect only data necessary for our services</li>
                <li><strong>Necessity:</strong> We retain data only as long as needed for its purpose</li>
                <li><strong>Security:</strong> Data is securely deleted when retention period ends</li>
                <li><strong>Transparency:</strong> Clear retention periods for different data types</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-fg mb-4">2. Retention Periods by Data Type</h2>
            <div className="space-y-4 text-sm">
              
              <div className="p-4 bg-dark-tertiary rounded-lg">
                <h3 className="font-semibold text-fg mb-2">Account and Profile Information</h3>
                <p className="mb-2"><strong>Retention Period:</strong> While your account is active</p>
                <p><strong>Purpose:</strong> Account management and service provision</p>
                <p><strong>Deletion:</strong> Permanently and immediately deleted the moment you delete your account. There is no grace period</p>
              </div>

              <div className="p-4 bg-dark-tertiary rounded-lg">
                <h3 className="font-semibold text-fg mb-2">Project Data</h3>
                <p className="mb-2"><strong>Retention Period:</strong> While the project exists</p>
                <p><strong>Purpose:</strong> Project collaboration and management</p>
                <p><strong>Deletion:</strong> Deleted immediately when you delete the project or your account</p>
              </div>

              <div className="p-4 bg-dark-tertiary rounded-lg">
                <h3 className="font-semibold text-fg mb-2">Project Chat Messages and Applications</h3>
                <p className="mb-2"><strong>Retention Period:</strong> Until account deletion, then indefinitely in anonymized form</p>
                <p><strong>Purpose:</strong> Preserving the other party's conversation or application history</p>
                <p><strong>Deletion:</strong> Immediately disassociated from your identity when you delete your account. The message or application text remains, but is no longer linked to you</p>
              </div>

              <div className="p-4 bg-dark-tertiary rounded-lg">
                <h3 className="font-semibold text-fg mb-2">Team Chat Membership, Invites and Chat Settings</h3>
                <p className="mb-2"><strong>Retention Period:</strong> While the project exists. Invites and join requests until they are answered or cancelled</p>
                <p><strong>Purpose:</strong> Knowing who is in each team chat, with what access, and each person&apos;s own notification settings</p>
                <p><strong>Deletion:</strong> Deleted with the project. When you delete your account, your chat settings and invites are deleted and your membership record is disassociated from your identity</p>
              </div>

              <div className="p-4 bg-dark-tertiary rounded-lg">
                <h3 className="font-semibold text-fg mb-2">Online Time</h3>
                <p className="mb-2"><strong>Retention Period:</strong> Only the latest time you had Messages open, overwritten each time</p>
                <p><strong>Purpose:</strong> Showing teammates that you are online (never shown when Browse privately is on)</p>
                <p><strong>Deletion:</strong> Deleted when you delete your account</p>
              </div>

              <div className="p-4 bg-dark-tertiary rounded-lg">
                <h3 className="font-semibold text-fg mb-2">Direct Messages</h3>
                <p className="mb-2"><strong>Retention Period:</strong> While both people&apos;s accounts exist</p>
                <p><strong>Purpose:</strong> Letting two members talk privately</p>
                <p><strong>Deletion:</strong> The whole conversation is deleted, for both people, when either person deletes their account. You can also ask us to delete a conversation at privacy@kvelpo.com</p>
              </div>

              <div className="p-4 bg-dark-tertiary rounded-lg">
                <h3 className="font-semibold text-fg mb-2">Project Views</h3>
                <p className="mb-2"><strong>Retention Period:</strong> While the project exists</p>
                <p><strong>Purpose:</strong> Showing project owners how many people viewed their project and, for owners on Pro, who</p>
                <p><strong>Deletion:</strong> Views you made are deleted when you delete your account. Views of a project are deleted with the project</p>
              </div>

              <div className="p-4 bg-dark-tertiary rounded-lg">
                <h3 className="font-semibold text-fg mb-2">Anonymous Page-View Counts</h3>
                <p className="mb-2"><strong>Retention Period:</strong> Kept as daily totals</p>
                <p><strong>Purpose:</strong> Understanding how the service is used</p>
                <p><strong>Deletion:</strong> These counts contain no personal data and are not linked to any account, so there is nothing to delete when you delete your account</p>
              </div>

              <div className="p-4 bg-dark-tertiary rounded-lg">
                <h3 className="font-semibold text-fg mb-2">Notifications</h3>
                <p className="mb-2"><strong>Retention Period:</strong> 6 months</p>
                <p><strong>Purpose:</strong> Telling you about applications, decisions and warnings</p>
                <p><strong>Deletion:</strong> Deleted automatically 6 months after they were created, or immediately when you delete your account</p>
              </div>

              <div className="p-4 bg-dark-tertiary rounded-lg">
                <h3 className="font-semibold text-fg mb-2">Support Messages</h3>
                <p className="mb-2"><strong>Retention Period:</strong> 12 months</p>
                <p><strong>Purpose:</strong> Answering you and handling follow-up questions</p>
                <p><strong>Deletion:</strong> Deleted automatically 12 months after you sent them, or immediately when you delete your account</p>
              </div>

              <div className="p-4 bg-dark-tertiary rounded-lg">
                <h3 className="font-semibold text-fg mb-2">Reports and Moderation Records</h3>
                <p className="mb-2"><strong>Retention Period:</strong> Reports: 12 months after they are resolved. Moderation log: up to 3 years</p>
                <p><strong>Purpose:</strong> Keeping the platform safe and showing what was decided and why</p>
                <p><strong>Deletion:</strong> The optional email address in a report is deleted as soon as the report is resolved. When you delete your account, reports about your profile are deleted and the rest are disconnected from your identity</p>
              </div>

              <div className="p-4 bg-dark-tertiary rounded-lg">
                <h3 className="font-semibold text-fg mb-2">Technical Request Logs</h3>
                <p className="mb-2"><strong>Retention Period:</strong> A short period (from about an hour to a few days, depending on the plan)</p>
                <p><strong>Purpose:</strong> Operating and securing the hosting infrastructure</p>
                <p><strong>Deletion:</strong> Held by our hosting provider, Vercel. We do not store IP addresses or device details in our database, apart from a salted one-way hash of the IP address kept with support messages and reports from signed-out visitors (only to limit spam), which is deleted with them</p>
              </div>

              <div className="p-4 bg-dark-tertiary rounded-lg">
                <h3 className="font-semibold text-fg mb-2">Boost and Withdrawal Records</h3>
                <p className="mb-2"><strong>Retention Period:</strong> Up to 7 years (accounting requirements)</p>
                <p><strong>Purpose:</strong> Applying the Boost to the right project, handling withdrawals and refunds, and keeping accounting records</p>
                <p><strong>Deletion:</strong> Disconnected from your identity when you delete your account. The record itself is kept</p>
              </div>

              <div className="p-4 bg-dark-tertiary rounded-lg">
                <h3 className="font-semibold text-fg mb-2">Payment and Billing Data</h3>
                <p className="mb-2"><strong>Retention Period:</strong> 7 years (financial regulations)</p>
                <p><strong>Purpose:</strong> Payment processing, fraud prevention, legal compliance</p>
                <p><strong>Deletion:</strong> Held by our payment processor, Stripe, as required by financial regulations; we do not store your card details ourselves</p>
              </div>

              <div className="p-4 bg-dark-tertiary rounded-lg">
                <h3 className="font-semibold text-fg mb-2">Terms Acceptance and Age Confirmation</h3>
                <p className="mb-2"><strong>Retention Period:</strong> While your account exists</p>
                <p><strong>Purpose:</strong> Proving what you agreed to and that you meet our age rules</p>
                <p><strong>Deletion:</strong> Deleted immediately when you delete your account</p>
              </div>
            </div>

            <p className="mt-4 text-sm">
              Apart from the project view records and the anonymous page-view counts described above, we do not collect analytics or usage-tracking data. If that changes, we will update this policy first.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-fg mb-4">3. Early Deletion Criteria</h2>
            <div className="space-y-3 text-sm">
              <p>We may delete data earlier than the stated retention periods when:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>The data is no longer needed for its original purpose</li>
                <li>You withdraw your consent for processing (where applicable)</li>
                <li>We receive a deletion request from you</li>
                <li>The data is inaccurate, incomplete, or irrelevant</li>
                <li>Retaining the data poses an unacceptable security risk</li>
                <li>Required by applicable law or regulation</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-fg mb-4">4. Data Deletion Process</h2>
            <div className="space-y-3 text-sm">
              <p>When data is deleted, we:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Remove it from active databases and production systems</li>
                <li>Delete it from backups within the retention period</li>
                <li>Erase it from any third-party services where feasible</li>
                <li>Securely wipe storage media when physical media is disposed</li>
              </ul>
              <p className="mt-4">For certain data types like payment records, we may retain anonymized/aggregated data for business intelligence and compliance purposes.</p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-fg mb-4">5. Your Right to Deletion</h2>
            <div className="space-y-3 text-sm">
              <p>Under GDPR, you have the right to request deletion of your personal data ("Right to be Forgotten"). You can:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Delete your entire account through profile settings</li>
                <li>Request specific data deletion through privacy@kvelpo.com</li>
                <li>Withdraw consent to stop further processing</li>
              </ul>
              <p className="mt-4">We will respond to deletion requests within 30 days, subject to any legal obligations we may have to retain certain data.</p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-fg mb-4">6. Exceptions to Deletion</h2>
            <div className="space-y-3 text-sm">
              <p>We may retain data beyond the stated periods when:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Legal Requirements:</strong> Required by law, court order, or government regulation</li>
                <li><strong>Security Purposes:</strong> Necessary for fraud prevention, security threats, or technical issues</li>
                <li><strong>Business Operations:</strong> Essential for legitimate business interests where deletion would impair our ability to provide services</li>
                <li><strong>Contractual Obligations:</strong> Required to fulfill our contractual obligations to you</li>
                <li><strong>Dispute Resolution:</strong> Needed to establish, exercise, or defend legal claims</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-fg mb-4">7. Data Anonymization</h2>
            <div className="space-y-3 text-sm">
              <p>Where possible, we anonymize or pseudonymize data before long-term retention. This means:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Removing personally identifiable information</li>
                <li>Using unique identifiers instead of personal data</li>
                <li>Aggregating data to prevent identification of individuals</li>
                <li>Applying statistical techniques to prevent re-identification</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-fg mb-4">8. Updates to This Policy</h2>
            <p className="text-sm">
              We may update this Data Retention Policy from time to time. We will notify you of any material changes by posting the updated policy on this page and updating the "Last Updated" date.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-fg mb-4">9. Contact Information</h2>
            <div className="mt-4 p-4 bg-dark-tertiary rounded-lg">
              <p className="text-sm"><strong>Company:</strong> Kvelpo SIA</p>
              <p className="text-sm"><strong>Email:</strong> privacy@kvelpo.com</p>
              <p className="text-sm"><strong>Address:</strong> "Melnāji", Suntažu pagasts, Ogres novads, LV-5060, Latvia</p>
            </div>
          </section>
    </LegalPageShell>
  );
}