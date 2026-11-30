-- Neon Postgres schema for StackLock. The /api/commit route also runs this
-- idempotently on first use, so running it by hand is optional.
CREATE TABLE IF NOT EXISTS commitments (
  id           BIGSERIAL PRIMARY KEY,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  event        TEXT NOT NULL CHECK (event IN ('user_commits_stack', 'stack_recommitted')),
  stack_id     TEXT NOT NULL,
  stack_name   TEXT NOT NULL,
  has_idea     BOOLEAN NOT NULL DEFAULT false,
  distinct_id  TEXT
);
