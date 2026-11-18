-- Jobs schema: the relational heart of CareerConnect.
-- Owner: Java job service. Application and interview state lives here.

CREATE SCHEMA IF NOT EXISTS jobs;

CREATE TABLE jobs.companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  website text,
  logo_url text,
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX ux_companies_name ON jobs.companies (lower(name));

CREATE TABLE jobs.recruiters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES jobs.companies (id) ON DELETE CASCADE,
  user_id uuid NOT NULL UNIQUE,
  full_name text NOT NULL,
  title text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ix_recruiters_company ON jobs.recruiters (company_id);

CREATE TABLE jobs.jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES jobs.companies (id) ON DELETE CASCADE,
  recruiter_id uuid NOT NULL REFERENCES jobs.recruiters (id),
  title text NOT NULL,
  description text NOT NULL,
  location text NOT NULL,
  work_mode text NOT NULL CHECK (work_mode IN ('ONSITE', 'REMOTE', 'HYBRID')),
  employment_type text NOT NULL CHECK (
    employment_type IN ('FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP')
  ),
  experience_level text NOT NULL CHECK (
    experience_level IN ('ENTRY', 'JUNIOR', 'MID', 'SENIOR', 'LEAD')
  ),
  salary_min numeric(12, 2) NOT NULL CHECK (salary_min >= 0),
  salary_max numeric(12, 2) NOT NULL CHECK (salary_max >= salary_min),
  status text NOT NULL DEFAULT 'PUBLISHED' CHECK (
    status IN ('DRAFT', 'PUBLISHED', 'CLOSED', 'REPORTED')
  ),
  posted_at timestamptz NOT NULL DEFAULT now(),
  closes_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ix_jobs_title ON jobs.jobs (lower(title));
CREATE INDEX ix_jobs_company ON jobs.jobs (company_id);
CREATE INDEX ix_jobs_location ON jobs.jobs (lower(location));
CREATE INDEX ix_jobs_status_posted ON jobs.jobs (status, posted_at DESC);
CREATE INDEX ix_jobs_salary ON jobs.jobs (salary_min, salary_max);
CREATE INDEX ix_jobs_filters ON jobs.jobs (work_mode, employment_type, experience_level);

CREATE TABLE jobs.job_skills (
  job_id uuid NOT NULL REFERENCES jobs.jobs (id) ON DELETE CASCADE,
  skill text NOT NULL,
  PRIMARY KEY (job_id, skill)
);

CREATE INDEX ix_job_skills_skill ON jobs.job_skills (lower(skill));

CREATE TABLE jobs.applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES jobs.jobs (id) ON DELETE CASCADE,
  seeker_id uuid NOT NULL,
  resume_url text,
  cover_letter text,
  status text NOT NULL DEFAULT 'APPLIED' CHECK (
    status IN ('APPLIED', 'ASSESSMENT', 'INTERVIEW', 'SELECTED', 'REJECTED')
  ),
  applied_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- One application per job per seeker.
CREATE UNIQUE INDEX ux_application_job_seeker ON jobs.applications (job_id, seeker_id);
CREATE INDEX ix_applications_seeker ON jobs.applications (seeker_id, applied_at DESC);
CREATE INDEX ix_applications_job ON jobs.applications (job_id);
CREATE INDEX ix_applications_status ON jobs.applications (status);

CREATE TABLE jobs.application_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES jobs.applications (id) ON DELETE CASCADE,
  author_id uuid NOT NULL,
  author_role text NOT NULL CHECK (author_role IN ('JOB_SEEKER', 'RECRUITER', 'ADMIN')),
  note text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ix_application_notes_app ON jobs.application_notes (application_id, created_at DESC);

CREATE TABLE jobs.saved_jobs (
  user_id uuid NOT NULL,
  job_id uuid NOT NULL REFERENCES jobs.jobs (id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, job_id)
);

CREATE INDEX ix_saved_jobs_job ON jobs.saved_jobs (job_id);

CREATE TABLE jobs.interviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES jobs.applications (id) ON DELETE CASCADE,
  scheduled_at timestamptz NOT NULL,
  duration_minutes integer NOT NULL DEFAULT 45 CHECK (duration_minutes > 0),
  mode text NOT NULL CHECK (mode IN ('ONLINE', 'PHONE', 'ONSITE')),
  location_or_link text,
  notes text,
  status text NOT NULL DEFAULT 'SCHEDULED' CHECK (
    status IN ('SCHEDULED', 'COMPLETED', 'CANCELLED')
  ),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ix_interviews_application ON jobs.interviews (application_id);
CREATE INDEX ix_interviews_scheduled ON jobs.interviews (scheduled_at);
