-- Saved job searches (alerts). Each row is a user's saved filter that can be
-- matched against newly published jobs to create in-app notifications.
CREATE TABLE IF NOT EXISTS engagement.saved_job_searches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES identity.users (id) ON DELETE CASCADE,
  name text NOT NULL,
  query text,
  location text,
  work_mode text,
  employment_type text,
  experience_level text,
  min_salary integer,
  skills text[] NOT NULL DEFAULT '{}'::text[],
  is_active boolean NOT NULL DEFAULT true,
  last_notified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS saved_job_searches_user_idx
  ON engagement.saved_job_searches (user_id, is_active);
