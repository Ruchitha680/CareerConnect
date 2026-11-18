-- Identity schema: who the user is and how they sign in.
-- Owner: Node API. Other services read this data through APIs, not through SQL.

CREATE SCHEMA IF NOT EXISTS identity;

CREATE TABLE identity.users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL CHECK (role IN ('JOB_SEEKER', 'RECRUITER', 'ADMIN')),
  phone text,
  avatar_url text,
  email_verified boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'SUSPENDED', 'DELETED')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Emails are case-insensitive, so the unique rule is on the lowercased value.
CREATE UNIQUE INDEX ux_users_email ON identity.users (lower(email));
CREATE INDEX ix_users_role ON identity.users (role);
CREATE INDEX ix_users_created_at ON identity.users (created_at DESC);

CREATE TABLE identity.credentials (
  user_id uuid PRIMARY KEY REFERENCES identity.users (id) ON DELETE CASCADE,
  password_hash text NOT NULL,
  password_updated_at timestamptz NOT NULL DEFAULT now(),
  failed_login_attempts integer NOT NULL DEFAULT 0 CHECK (failed_login_attempts >= 0),
  locked_until timestamptz
);

CREATE TABLE identity.refresh_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES identity.users (id) ON DELETE CASCADE,
  family_id uuid NOT NULL,
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz
);

CREATE INDEX ix_refresh_tokens_user ON identity.refresh_tokens (user_id);
CREATE INDEX ix_refresh_tokens_family ON identity.refresh_tokens (family_id);
CREATE INDEX ix_refresh_tokens_expires ON identity.refresh_tokens (expires_at);

CREATE TABLE identity.email_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES identity.users (id) ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  type text NOT NULL CHECK (type IN ('VERIFY_EMAIL', 'RESET_PASSWORD')),
  expires_at timestamptz NOT NULL,
  used_at timestamptz
);

CREATE INDEX ix_email_tokens_user ON identity.email_tokens (user_id);

CREATE TABLE identity.profiles (
  user_id uuid PRIMARY KEY REFERENCES identity.users (id) ON DELETE CASCADE,
  headline text,
  summary text,
  location text,
  years_experience integer NOT NULL DEFAULT 0 CHECK (years_experience >= 0),
  desired_salary_min numeric(12, 2) CHECK (desired_salary_min >= 0),
  desired_salary_max numeric(12, 2) CHECK (desired_salary_max >= 0),
  skills text[] NOT NULL DEFAULT '{}',
  links jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE identity.settings (
  user_id uuid PRIMARY KEY REFERENCES identity.users (id) ON DELETE CASCADE,
  theme text NOT NULL DEFAULT 'SYSTEM' CHECK (theme IN ('LIGHT', 'DARK', 'SYSTEM')),
  email_notifications boolean NOT NULL DEFAULT true,
  push_notifications boolean NOT NULL DEFAULT true,
  locale text NOT NULL DEFAULT 'en',
  updated_at timestamptz NOT NULL DEFAULT now()
);
