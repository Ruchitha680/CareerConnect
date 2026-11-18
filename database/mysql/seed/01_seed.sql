-- Demo content for the MySQL learning module. Safe to run more than once.

INSERT IGNORE INTO technologies (name, slug)
VALUES
  ('Java', 'java'),
  ('JavaScript', 'javascript'),
  ('React', 'react'),
  ('Node.js', 'nodejs'),
  ('Spring Boot', 'spring-boot'),
  ('SQL', 'sql'),
  ('Python', 'python');

INSERT INTO questions (technology_id, level, prompt)
SELECT t.id, 'BEGINNER', 'What is the difference between == and === in JavaScript?'
FROM technologies t
WHERE t.slug = 'javascript'
  AND NOT EXISTS (
    SELECT 1 FROM questions q WHERE q.technology_id = t.id AND q.prompt = 'What is the difference between == and === in JavaScript?'
  );

INSERT INTO answers (question_id, sample_answer, explanation)
SELECT q.id,
  '=== compares value and type; == converts types before comparing.',
  'Prefer === unless a deliberate conversion is needed.'
FROM questions q
JOIN technologies t ON t.id = q.technology_id
WHERE t.slug = 'javascript'
  AND q.prompt = 'What is the difference between == and === in JavaScript?'
  AND NOT EXISTS (SELECT 1 FROM answers a WHERE a.question_id = q.id);

INSERT INTO questions (technology_id, level, prompt)
SELECT t.id, 'INTERMEDIATE', 'How does dependency injection make a Spring Boot service easier to test?'
FROM technologies t
WHERE t.slug = 'spring-boot'
  AND NOT EXISTS (
    SELECT 1 FROM questions q WHERE q.technology_id = t.id AND q.prompt = 'How does dependency injection make a Spring Boot service easier to test?'
  );

INSERT INTO answers (question_id, sample_answer, explanation)
SELECT q.id,
  'The dependency is passed in, so a test can supply a mock implementation.',
  'Constructor injection keeps the dependency explicit and the class immutable.'
FROM questions q
JOIN technologies t ON t.id = q.technology_id
WHERE t.slug = 'spring-boot'
  AND q.prompt = 'How does dependency injection make a Spring Boot service easier to test?'
  AND NOT EXISTS (SELECT 1 FROM answers a WHERE a.question_id = q.id);

INSERT INTO resources (technology_id, title, url)
SELECT t.id, 'MDN JavaScript guide', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide'
FROM technologies t
WHERE t.slug = 'javascript'
  AND NOT EXISTS (SELECT 1 FROM resources r WHERE r.technology_id = t.id AND r.title = 'MDN JavaScript guide');

INSERT INTO resources (technology_id, title, url)
SELECT t.id, 'Spring Boot reference', 'https://docs.spring.io/spring-boot/docs/current/reference/html/'
FROM technologies t
WHERE t.slug = 'spring-boot'
  AND NOT EXISTS (SELECT 1 FROM resources r WHERE r.technology_id = t.id AND r.title = 'Spring Boot reference');
