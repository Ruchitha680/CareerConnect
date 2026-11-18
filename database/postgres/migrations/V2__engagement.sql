-- Engagement schema: platform activity that is not part of the job domain.
-- Owner: Node API. User IDs are plain values because users live in another schema.

CREATE SCHEMA IF NOT EXISTS engagement;

CREATE TABLE engagement.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  type text NOT NULL CHECK (
    type IN ('APPLICATION_STATUS', 'INTERVIEW_REMINDER', 'NEW_JOB', 'SYSTEM')
  ),
  title text NOT NULL,
  body text NOT NULL,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ix_notifications_user_created ON engagement.notifications (user_id, created_at DESC);
CREATE INDEX ix_notifications_unread ON engagement.notifications (user_id) WHERE read_at IS NULL;

CREATE TABLE engagement.device_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  platform text NOT NULL CHECK (platform IN ('WEB', 'ANDROID', 'IOS')),
  token text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ix_device_tokens_user ON engagement.device_tokens (user_id);

CREATE TABLE engagement.reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid NOT NULL,
  target_type text NOT NULL CHECK (target_type IN ('JOB', 'USER')),
  target_id uuid NOT NULL,
  reason text NOT NULL CHECK (reason IN ('SPAM', 'MISLEADING', 'ABUSE', 'OTHER')),
  details text,
  status text NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'REVIEWING', 'RESOLVED', 'DISMISSED')),
  created_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz
);

CREATE INDEX ix_reports_status ON engagement.reports (status, created_at DESC);
CREATE INDEX ix_reports_target ON engagement.reports (target_type, target_id);

CREATE TABLE engagement.activity_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id uuid,
  event_type text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ix_activity_user_created ON engagement.activity_events (user_id, created_at DESC);
CREATE INDEX ix_activity_type ON engagement.activity_events (event_type, created_at DESC);
