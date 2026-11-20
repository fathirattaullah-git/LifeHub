-- This is an empty migration.
ALTER TABLE "tasks"
  ADD CONSTRAINT "tasks_title_not_blank"
  CHECK (length(trim("title")) BETWEEN 1 AND 160);

ALTER TABLE "notes"
  ADD CONSTRAINT "notes_title_not_blank"
  CHECK (length(trim("title")) BETWEEN 1 AND 160);

ALTER TABLE "schedule_events"
  ADD CONSTRAINT "schedule_valid_range"
  CHECK ("end_at" IS NULL OR "end_at" > "start_at");

ALTER TABLE "transactions"
  ADD CONSTRAINT "transactions_amount_positive"
  CHECK ("amount" > 0);

ALTER TABLE "transactions"
  ADD CONSTRAINT "transactions_category_not_blank"
  CHECK (length(trim("category")) BETWEEN 1 AND 60);