-- Company reviews: job seekers rate and review companies.
-- Owner: Java job service.

CREATE TABLE jobs.company_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES jobs.companies (id) ON DELETE CASCADE,
  seeker_id uuid NOT NULL,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title text,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- One review per company per seeker.
CREATE UNIQUE INDEX ux_company_reviews_company_seeker
  ON jobs.company_reviews (company_id, seeker_id);
CREATE INDEX ix_company_reviews_company
  ON jobs.company_reviews (company_id, created_at DESC);
