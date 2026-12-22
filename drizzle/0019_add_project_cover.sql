-- The look of a project's cover: which shape the stripes take and the colour behind them.
-- Only adds two optional columns, so the previous version of the site keeps working. Projects
-- without a choice get a look worked out from their id (src/lib/cover.ts).
ALTER TABLE "kvelpo_project" ADD COLUMN IF NOT EXISTS "coverShape" varchar(16);
ALTER TABLE "kvelpo_project" ADD COLUMN IF NOT EXISTS "coverBackground" varchar(16);
