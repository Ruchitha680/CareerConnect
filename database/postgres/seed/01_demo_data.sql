-- Demo data for local development and demos only.
-- Safe to run more than once: every insert ignores conflicts.

INSERT INTO identity.users (id, email, full_name, role, email_verified)
VALUES
  ('10000000-0000-4000-8000-000000000001', 'seeker@careerconnect.local', 'Asha Seeker', 'JOB_SEEKER', true),
  ('10000000-0000-4000-8000-000000000002', 'recruiter@careerconnect.local', 'Ravi Recruiter', 'RECRUITER', true),
  ('10000000-0000-4000-8000-000000000003', 'admin@careerconnect.local', 'Maya Admin', 'ADMIN', true),
  ('10000000-0000-4000-8000-000000000004', 'recruiter2@careerconnect.local', 'Nina Hiring', 'RECRUITER', true)
ON CONFLICT DO NOTHING;

INSERT INTO identity.profiles (user_id, headline, location, years_experience, skills)
VALUES
  ('10000000-0000-4000-8000-000000000001', 'Backend developer learning Spring Boot', 'Bengaluru', 3, ARRAY['Java', 'SQL', 'React']),
  ('10000000-0000-4000-8000-000000000002', 'Talent partner at TechNova', 'Bengaluru', 6, ARRAY[]::text[]),
  ('10000000-0000-4000-8000-000000000003', 'Platform administrator', 'Remote', 8, ARRAY[]::text[]),
  ('10000000-0000-4000-8000-000000000004', 'Engineering manager at DataWorks', 'Pune', 9, ARRAY[]::text[])
ON CONFLICT DO NOTHING;

INSERT INTO identity.settings (user_id, theme)
VALUES
  ('10000000-0000-4000-8000-000000000001', 'DARK'),
  ('10000000-0000-4000-8000-000000000002', 'LIGHT'),
  ('10000000-0000-4000-8000-000000000003', 'SYSTEM'),
  ('10000000-0000-4000-8000-000000000004', 'LIGHT')
ON CONFLICT DO NOTHING;

INSERT INTO jobs.companies (id, name, website, description)
VALUES
  ('20000000-0000-4000-8000-000000000001', 'TechNova', 'https://example.com/technova', 'Product engineering company'),
  ('20000000-0000-4000-8000-000000000002', 'DataWorks', 'https://example.com/dataworks', 'Data and analytics consultancy')
ON CONFLICT DO NOTHING;

INSERT INTO jobs.recruiters (id, company_id, user_id, full_name, title)
VALUES
  ('25000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002', 'Ravi Recruiter', 'Engineering Recruiter'),
  ('25000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000004', 'Nina Hiring', 'Hiring Manager')
ON CONFLICT DO NOTHING;

INSERT INTO jobs.jobs (
  id, company_id, recruiter_id, title, description, location, work_mode,
  employment_type, experience_level, salary_min, salary_max
)
VALUES
  ('30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', '25000000-0000-4000-8000-000000000001', 'Java Developer', 'Build Spring Boot services and REST APIs.', 'Bengaluru', 'REMOTE', 'FULL_TIME', 'MID', 90000, 130000),
  ('30000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', '25000000-0000-4000-8000-000000000001', 'Frontend React Engineer', 'Build responsive SaaS dashboards with React and TypeScript.', 'Pune', 'HYBRID', 'FULL_TIME', 'JUNIOR', 70000, 100000),
  ('30000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000002', '25000000-0000-4000-8000-000000000002', 'Data Analyst', 'Turn product data into clear reports and charts.', 'Bengaluru', 'ONSITE', 'FULL_TIME', 'ENTRY', 50000, 70000),
  ('30000000-0000-4000-8000-000000000004', '20000000-0000-4000-8000-000000000002', '25000000-0000-4000-8000-000000000002', 'Spring Boot Backend Engineer', 'Design secure microservices with PostgreSQL.', 'Remote', 'REMOTE', 'CONTRACT', 'SENIOR', 120000, 160000),
  ('30000000-0000-4000-8000-000000000005', '20000000-0000-4000-8000-000000000001', '25000000-0000-4000-8000-000000000001', 'Python ML Engineer', 'Build resume and text analysis models with scikit-learn.', 'Hyderabad', 'HYBRID', 'FULL_TIME', 'SENIOR', 130000, 180000),
  ('30000000-0000-4000-8000-000000000006', '20000000-0000-4000-8000-000000000002', '25000000-0000-4000-8000-000000000002', 'QA Intern', 'Write API tests and support release checks.', 'Pune', 'ONSITE', 'INTERNSHIP', 'ENTRY', 20000, 30000)
ON CONFLICT DO NOTHING;

INSERT INTO jobs.job_skills (job_id, skill)
VALUES
  ('30000000-0000-4000-8000-000000000001', 'Java'),
  ('30000000-0000-4000-8000-000000000001', 'Spring Boot'),
  ('30000000-0000-4000-8000-000000000001', 'SQL'),
  ('30000000-0000-4000-8000-000000000002', 'React'),
  ('30000000-0000-4000-8000-000000000002', 'TypeScript'),
  ('30000000-0000-4000-8000-000000000002', 'CSS'),
  ('30000000-0000-4000-8000-000000000003', 'SQL'),
  ('30000000-0000-4000-8000-000000000003', 'Pandas'),
  ('30000000-0000-4000-8000-000000000004', 'Java'),
  ('30000000-0000-4000-8000-000000000004', 'Spring Boot'),
  ('30000000-0000-4000-8000-000000000004', 'PostgreSQL'),
  ('30000000-0000-4000-8000-000000000005', 'Python'),
  ('30000000-0000-4000-8000-000000000005', 'NumPy'),
  ('30000000-0000-4000-8000-000000000005', 'scikit-learn'),
  ('30000000-0000-4000-8000-000000000006', 'Testing')
ON CONFLICT DO NOTHING;

INSERT INTO jobs.applications (id, job_id, seeker_id, status, cover_letter)
VALUES
  ('40000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'APPLIED', 'I have three years of Java experience.'),
  ('40000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', 'ASSESSMENT', 'I have built React dashboards.'),
  ('40000000-0000-4000-8000-000000000003', '30000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001', 'INTERVIEW', 'I enjoy working with data.'),
  ('40000000-0000-4000-8000-000000000004', '30000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000001', 'SELECTED', 'Spring Boot is my main stack.'),
  ('40000000-0000-4000-8000-000000000005', '30000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000001', 'REJECTED', 'I am learning machine learning.')
ON CONFLICT DO NOTHING;

INSERT INTO jobs.application_notes (id, application_id, author_id, author_role, note)
VALUES
  ('45000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'JOB_SEEKER', 'Applied through the job search page.'),
  ('45000000-0000-4000-8000-000000000002', '40000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000002', 'RECRUITER', 'Technical round scheduled for Friday.')
ON CONFLICT DO NOTHING;

INSERT INTO jobs.interviews (id, application_id, scheduled_at, duration_minutes, mode, location_or_link)
VALUES
  ('50000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000003', now() + interval '3 days', 45, 'ONLINE', 'https://meet.example.com/careerconnect-demo')
ON CONFLICT DO NOTHING;

INSERT INTO jobs.saved_jobs (user_id, job_id)
VALUES
  ('10000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000003'),
  ('10000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000005')
ON CONFLICT DO NOTHING;

INSERT INTO engagement.notifications (id, user_id, type, title, body, data)
VALUES
  ('60000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'APPLICATION_STATUS', 'Application updated', 'Your application for Data Analyst moved to Interview.', '{"applicationId": "40000000-0000-4000-8000-000000000003"}'::jsonb),
  ('60000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', 'INTERVIEW_REMINDER', 'Interview reminder', 'Your interview is in three days.', '{}'::jsonb),
  ('60000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001', 'NEW_JOB', 'New job match', 'A new Spring Boot role matches your skills.', '{"jobId": "30000000-0000-4000-8000-000000000004"}'::jsonb)
ON CONFLICT DO NOTHING;

INSERT INTO engagement.reports (id, reporter_id, target_type, target_id, reason, details)
VALUES
  ('70000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'JOB', '30000000-0000-4000-8000-000000000006', 'SPAM', 'Duplicate posting.')
ON CONFLICT DO NOTHING;

INSERT INTO engagement.activity_events (user_id, event_type, metadata)
SELECT '10000000-0000-4000-8000-000000000001', 'JOB_APPLIED', '{"seed": "true", "jobId": "30000000-0000-4000-8000-000000000001"}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM engagement.activity_events WHERE metadata->>'seed' = 'true'
);

INSERT INTO jobs.company_reviews (id, company_id, seeker_id, rating, title, body)
VALUES
  ('80000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', '90000000-0000-4000-8000-000000000001', 5, 'Great engineering culture', 'Supportive mentors and a clear path for backend developers.'),
  ('80000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', '90000000-0000-4000-8000-000000000002', 4, 'Solid remote setup', 'Remote-first teams with good documentation and tooling.'),
  ('80000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000002', '90000000-0000-4000-8000-000000000003', 4, 'Data-focused work', 'Interesting analytics projects and approachable managers.')
ON CONFLICT DO NOTHING;
