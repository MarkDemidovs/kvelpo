# Record of processing activities (GDPR Art. 30)

Controller: Kvelpo SIA, "Melnāji", Suntažu pagasts, Ogres novads, LV-5060, Latvia. Contact: privacy@kvelpo.com.
Last reviewed: 2026-11-22. Review whenever a new feature collects data or a provider changes.

One page: what data, why, the legal basis, where it goes, and for how long. The user-facing version is the
Privacy Policy (`/privacy`) and Data Retention page; keep this file in step with them.

| Activity | Data | Purpose | Legal basis | Recipients / where | Retention |
|---|---|---|---|---|---|
| Accounts and sign-in | Email, name, picture, sign-in method | Run accounts | Contract | Clerk (USA, DPF) | Until account deletion (we delete in Clerk too) |
| Profiles | Bio, skills, links, work experience | Public profile, matching | Contract | Neon database (AWS US East), Vercel (Frankfurt) | Until account deletion |
| Projects, roles, applications, team chat | Project text, applications, messages | Collaboration | Contract | Neon, Vercel | Until deleted; chat/applications anonymised on account deletion |
| Team chat membership and settings | Who is in each chat, how and when they joined, access level, left/removed, invites and join requests, chat name and description, each person's mute / notify choice and last-read time | Run team chats | Contract | Neon, Vercel | While the project exists; invites until answered; personal settings and invites deleted on account deletion, membership anonymised |
| Online status | One "last had Messages open" time per person | Show teammates who is online (hidden with Browse privately) | Legitimate interests | Neon | Overwritten each time; deleted on account deletion |
| Direct messages | Message text, two participants | Private messaging between members | Contract | Neon, Vercel | Deleted for both when either account is deleted |
| Pro subscriptions, Boosts, withdrawals | Plan, Stripe customer/subscription ids, Boost and withdrawal records | Take payment, deliver the service, refunds | Contract; legal obligation for accounting | Stripe (Ireland/USA), Neon | Accounting records up to 7 years, de-identified on account deletion |
| Project view insights | Viewer account, project, day, first skill, private flag | Show owners who is interested | Legitimate interests (see `view-insights-lia.md`) | Neon | While the project exists; viewer's rows deleted with their account |
| Explore ordering | Plan and Boost status | Order projects (Boost, Pro priority) | Contract / legitimate interests | Neon | n/a |
| Notifications and weekly summary | Notification text, counts | Tell owners about activity | Contract / legitimate interests | Neon | 6 months (cron `/api/cron/cleanup`) |
| Support messages | Name, email, message, salted IP hash (signed-out only) | Answer people | Contract / legitimate interests | Neon, read in admin inbox | 12 months (cron) |
| Reports and moderation | Report, optional reporter email, salted IP hash (signed-out only), warnings, suspensions, moderation log | Moderation, Digital Services Act | Legal obligation; legitimate interests | Neon; Clerk (ban); Zoho (notices) | Reports 12 months after resolution; reporter email deleted on resolution; moderation log 3 years (cron) |
| Terms and age confirmation | Versions accepted, date, 16+/18+ answer | Prove agreement, protect minors | Contract; legitimate interests / legal obligation | Neon | While the account exists |
| Transactional email | Email address, purchase / moderation details | Purchase confirmations, statements of reasons | Contract; legal obligation | Zoho (SMTP) | Not stored by us |
| Page-view counts | Daily counter per page and referrer host; no personal data | See how the service is used | n/a (anonymous) | Neon | Kept as daily totals |
| Hosting logs | IP, user agent (by Vercel) | Operate and secure hosting | Legitimate interests | Vercel (Frankfurt function region) | Short, set by Vercel's plan |

## Processors and transfers

- Clerk, Inc. (USA): EU-US Data Privacy Framework. Have a signed DPA on file.
- Stripe Payments Europe, Ltd. / Stripe, Inc.: DPF and standard contractual clauses. Independent controller for fraud prevention and its legal duties. DPA on file.
- Vercel, Inc.: DPF and standard contractual clauses. Functions run in `fra1` (Frankfurt).
- Neon, Inc.: database in AWS `us-east-1`. Standard contractual clauses in its DPA. (Consider moving the database to an EU region to avoid the transfer.)
- Zoho: email hosting and SMTP. DPA on file.

## Open items

- Confirm each DPA above is accepted in the provider's dashboard and save a PDF copy.
- Confirm Neon's DPA covers the SCCs as written in the Privacy Policy, or move the database to an EU region.
