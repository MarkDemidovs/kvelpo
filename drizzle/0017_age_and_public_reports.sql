-- Age confirmation, recorded with the Terms acceptance (16+ is required; 18+ is optional).
ALTER TABLE "kvelpo_user_consent" ADD COLUMN IF NOT EXISTS "ageConfirmedAt" timestamp with time zone;
ALTER TABLE "kvelpo_user_consent" ADD COLUMN IF NOT EXISTS "isAdult" boolean DEFAULT false NOT NULL;

-- Anyone can report content, even without an account: the reporter id becomes optional,
-- with an optional email (to confirm receipt and tell the outcome; deleted once resolved)
-- and a salted IP hash (only to limit spam).
ALTER TABLE "kvelpo_report" ALTER COLUMN "reporterClerkUserId" DROP NOT NULL;
ALTER TABLE "kvelpo_report" ADD COLUMN IF NOT EXISTS "reporterEmail" varchar(320);
ALTER TABLE "kvelpo_report" ADD COLUMN IF NOT EXISTS "ipHash" varchar(64);
CREATE INDEX IF NOT EXISTS "reports_ip_idx" ON "kvelpo_report" ("ipHash");
