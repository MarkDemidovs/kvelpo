# kvelpo TODO

Last updated 2026-11-22. Things only you can do are at the top.

## Needs you (legal and compliance update, 2026-11-22)
- [ ] **Registration number (and VAT number if registered)**: put them in `src/lib/company.ts` (`registrationNumber`, `vatNumber`). The footer, Terms, Privacy and Latvian pages show them as soon as they are set. Also double-check that Kvelpo SIA is registered in the Latvian company register.
- [ ] **Email sending (SMTP)**: purchase confirmations, moderation notices (ban/warn/removal) and report receipts are sent by email. Set `SMTP_HOST` (e.g. `smtp.zoho.eu`), `SMTP_PORT` (465), `SMTP_USER`, `SMTP_PASS` (a Zoho app password) and optionally `MAIL_FROM` on Vercel (and locally). Without them these emails are skipped (the app still works) but the Terms promise them, so set this before the new legal pages go live.
- [ ] **Stripe dashboard**: (1) set the Terms of Service and Privacy Policy URLs under Settings > Public details; (2) switch on Stripe Tax if you are registered for VAT (and the One-Stop Shop above EUR 10,000 of EU sales to consumers); (3) in Settings > Emails, keep customer receipts on; (4) confirm `STRIPE_WEBHOOK_SECRET` still matches.
- [ ] **Data processing agreements**: accept/sign Stripe's, Clerk's, Vercel's, Neon's and Zoho's DPAs and save a PDF of each in `docs/compliance/` (not in git if they contain anything private). Check that Neon's DPA really includes the Standard Contractual Clauses (the Privacy Policy says so), or move the database to an EU region (see `docs/compliance/records-of-processing.md`).
- [ ] **Latvian lawyer**: have the final Latvian and English Terms, Privacy, Cookies and Withdrawal pages reviewed. The Latvian text was written by Claude and must be checked.
- [ ] **Refunds when you end an account**: the Terms promise a refund of unused Pro/Boost time if you end or suspend an account that did nothing wrong. That is done by hand in Stripe for now.
- [ ] **Withdrawal records**: failed refunds are saved as `refund_failed` in `kvelpo_withdrawal`; refund those by hand in Stripe.
- [ ] **Boost price created and set on Vercel** (EUR 4, one-off, tax inclusive): done.
- [ ] **Pro prices on Vercel**: set `NEXT_PUBLIC_STRIPE_PRICE_PRO_MONTHLY` and `NEXT_PUBLIC_STRIPE_PRICE_PRO_YEARLY`, keep `NEXT_PUBLIC_STRIPE_PRICE_PRO`.
- [ ] **Pay the EUR 4 Boost once and refund it** (waiting on your friend), and try the new checkout tick boxes and the Withdraw button once with a real card.

## Deferred on purpose
- [ ] Separate the local dev DB from the live Neon DB (right now `.env` hits live).
- [ ] Per-project link previews (Open Graph images).
- [ ] "Fuel" donations: get legal advice first and use Stripe Connect so kvelpo never holds other people's money.
- [ ] Reporting individual messages (today people report projects/profiles with the button and anything else by email).

## Done in the legal and compliance update
- Company details in the footer; Latvian Terms, Privacy, Cookies, Withdrawal pages (`/lv/...`), plus Latvian pricing, checkout and terms gate (language switch in the footer).
- Withdrawal button (Membership page and `/withdrawal`), model withdrawal form, Boost waiver and 18+/terms tick boxes before every checkout, Stripe checkout text and locale.
- "Featured" is now "Sponsored", the "Verified" badge is now a "Pro" pill, Explore ordering is explained.
- Cookie banner removed (only essential cookies); Consent page rewritten as "Privacy choices"; Cookie Policy lists every cookie and storage key.
- Privacy Policy: purposes with legal bases, processors and transfers, retention, complaint right, withdrawal of consent. Terms: liability, termination, changes, indemnification, courts, PTAC, moderation and appeals, Explore ordering, age.
- Age question at the terms gate (16-17 or 18+), Browse privately on by default for under 18, direct messages between adults and under-18s need a shared project.
- Anyone can report a project or profile without an account; receipt confirmation and outcome notice; appeal info in every moderation notice.
- Retention cron (`/api/cron/cleanup`) deletes old notifications, support messages, resolved reports and the moderation log.
- Compliance documents in `docs/compliance/`: record of processing, breach plan, "who viewed" assessment.
