# Personal data breach plan

Last reviewed: 2026-11-22. Short on purpose, so it gets used.

A personal data breach is any loss, leak, unauthorised access or alteration of personal data (for example a leaked
database URL, a leaked API key, an admin account taken over, or a bug that shows one person's data to another).

## Who checks

- Both founders (the two admin accounts) watch for alerts: Vercel deployment/log errors, Stripe and Clerk security
  emails, Neon alerts, and anything users or researchers send to legal@kvelpo.com or privacy@kvelpo.com.
- The first person who notices tells the other straight away and writes down the time they found out.

## The first hour

1. Stop it: rotate the leaked secret (Vercel env var, Neon password, Stripe/Clerk keys), disable the affected
   feature, or take the page down.
2. Keep evidence: save logs and screenshots; do not delete anything yet.
3. Work out what happened: which data, whose, how many people, since when, whether it was only exposed or actually
   taken.

## Decide within 24 hours

- Is it likely to put people's rights and freedoms at risk (identity theft, discrimination, loss of confidentiality of
  private messages, payment fraud)? If unsure, treat it as yes.
- If **no risk**: record it in the log below and fix the cause. No notification needed.
- If **risk**: notify the Data State Inspectorate (Datu valsts inspekcija) **within 72 hours of becoming aware**,
  via https://www.dvi.gov.lv. A late notice must say why it was late.
- If **high risk** to people: also tell the people affected without undue delay, in plain language: what happened,
  what data, what we did, what they should do, and who to contact (privacy@kvelpo.com).

## Notification contents

What happened and when; the kinds of data and roughly how many people; the likely consequences; what we have done and
will do; contact point. It can be sent in stages if we do not know everything yet.

## After

Fix the root cause, record what we learned, and update this plan and the Privacy Policy if needed.

## Breach log

| Date found | What happened | People affected | Told DVI? | Told people? | Fixed |
|---|---|---|---|---|---|
| (none yet) | | | | | |
