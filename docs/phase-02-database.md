# Phase 2 - Database design

## 1. First, what is the application?

CareerConnect is a job platform with three kinds of people:

- a **job seeker** searches jobs, applies, saves jobs, uploads a resume, tracks interviews;
- a **recruiter** creates jobs, sees applicants, changes their status and schedules interviews;
- an **admin** manages users, reviews reported jobs and reads analytics.

Phase 1 created the plan and folders. **Phase 2 creates the actual data model** - the tables,
columns, rules and sample data those features will use.

## 2. Why build the database before the APIs?

An API needs to know where data lives and what rules it must follow. If we write endpoints
first, we often discover later that a table is missing or a rule cannot be enforced. In this
phase we decide:

- which service owns which table;
- which fields are required;
- which relationships are valid;
- which values are allowed (for example, an application status cannot be "UNKNOWN");
- which columns need indexes so search stays fast.

After this phase, Phase 3 (Java) and Phase 4 (Node) can write real endpoints against real
tables without guessing.

## 3. What was built

### 3.1 PostgreSQL - three schemas in one database

Think of a schema as a folder of tables inside the database.

| Schema       | Owner        | What it stores                                                                   |
| ------------ | ------------ | -------------------------------------------------------------------------------- |
| `identity`   | Node API     | users, passwords (hashes later), refresh tokens, profiles, settings              |
| `engagement` | Node API     | notifications, devices, reports, activity events                                 |
| `jobs`       | Java service | companies, recruiters, jobs, skills, applications, notes, saved jobs, interviews |

**Why not put everything in one schema?** Because one service must be clearly responsible for
each table. The Java service writes job data; the Node API writes user data. Separating them
prevents "who changed this row?" confusion.

**Why not use foreign keys between schemas?** Because the two services own their data. If the
Node API deletes a user, the Java service should react through an API/event, not through a
database cascade it cannot see. So `applications.seeker_id` is a plain UUID that the Java
service trusts from the verified JWT.

Important tables and their purpose:

| Table                      | Purpose                                                             |
| -------------------------- | ------------------------------------------------------------------- |
| `identity.users`           | Core account: email, role, verification flag, status                |
| `identity.credentials`     | Password hash and login lockout fields, one row per user            |
| `identity.refresh_tokens`  | Long-lived sessions with rotation and revocation                    |
| `identity.email_tokens`    | Verification and password-reset tokens                              |
| `identity.profiles`        | Headline, location, experience, skills, desired salary              |
| `identity.settings`        | Theme and notification preferences                                  |
| `engagement.notifications` | In-app notification list                                            |
| `engagement.reports`       | Reported jobs/users for admin review                                |
| `jobs.jobs`                | A job posting with title, salary, location, type and status         |
| `jobs.job_skills`          | One row per required skill, so "find jobs with React" uses an index |
| `jobs.applications`        | A seeker's application to a job, with one of five statuses          |
| `jobs.application_notes`   | Notes added by seekers or recruiters                                |
| `jobs.interviews`          | Scheduled interview date, mode and status                           |

### 3.2 Rules built into the tables

| Rule type   | Example                                    | What it prevents                            |
| ----------- | ------------------------------------------ | ------------------------------------------- |
| Primary key | `users.id`                                 | Duplicate or unidentified users             |
| Foreign key | `jobs.company_id -> companies.id`          | A job that points to no company             |
| Unique      | `lower(email)`, `(job_id, seeker_id)`      | Two accounts with one email; applying twice |
| Check       | `status IN ('APPLIED', ...)`               | Invalid status values                       |
| Check       | `salary_max >= salary_min`                 | A salary range like 90000–50000             |
| Index       | `ix_jobs_title`, `ix_notifications_unread` | Slow search and slow unread lists           |

### 3.3 MongoDB - AI history

The Python AI service will store resume analyses and interview sessions. Their shape changes
often as prompts and scoring rules improve, so they are documents, not fixed tables.

- `resume_analyses`: skills found, score breakdown, missing skills, suggestions.
- `interview_sessions`: generated questions, user answers, scores and feedback.
- `prep_contents`: cached question sets by technology and level.

Each collection has a validator (required fields, score between 0 and 100) and indexes so
"my latest analyses" is a fast query.

### 3.4 MySQL - learning module only

A tiny question bank (`technologies`, `questions`, `answers`, `resources`) used to practise a
second SQL dialect and a different driver. It is not a copy of production data.

### 3.5 Migrations and seed data

- `setup.mjs` creates the `careerconnect` database, applies `V1`, `V2`, `V3` in order and
  records their checksums in `public._migrations`. It then inserts demo data once.
- `verify.mjs` checks tables, keys, indexes, seeded rows, invalid-input rejection and a real
  analytics query. Constraint checks run inside transactions that are rolled back, so testing
  never leaves bad data behind.

## 4. How the rest of the app will use this

```text
React user clicks "Apply"
  -> REST call to Java service
  -> Java validates JWT and inserts one row into jobs.applications
  -> Java returns the new application to React

React opens Dashboard
  -> GraphQL query to Node API
  -> Node reads identity/engagement tables it owns
  -> Node calls Java REST for application counts
  -> Node returns one combined response

React uploads a resume
  -> Node stores the file using the local storage adapter
  -> Node calls Python AI service
  -> Python writes a document into MongoDB resume_analyses
```

The frontend never talks to a database directly. Every access goes through an API.

## 5. Commands used

```bash
# PostgreSQL against the native server on this machine
DATABASE_URL=postgresql://ruchitha@localhost:5432/careerconnect npm run db:setup
DATABASE_URL=postgresql://ruchitha@localhost:5432/careerconnect npm run db:verify

# MongoDB (default local port 27017)
npm run db:mongo:init
npm run db:mongo:seed
npm run db:mongo:verify

# MySQL requires the Docker container (Docker Desktop must be running)
npm run db:up
# then apply database/mysql/migrations and seed, then npm run db:mysql:verify
```

All three database checks were run successfully on this machine: PostgreSQL (migrations,
constraints, seed and analytics), MongoDB (collections, validators, indexes and history query),
and MySQL in the Docker container (tables, foreign keys, seed and a three-table JOIN).

## 6. Simple explanations of the vocabulary

| Word             | Simple meaning                                              |
| ---------------- | ----------------------------------------------------------- |
| Table            | Rows and columns, like a spreadsheet                        |
| Schema           | A named folder that groups tables                           |
| Primary key      | A unique ID for each row                                    |
| Foreign key      | A field that must point to an existing row in another table |
| Index            | A lookup shortcut, like the index of a book                 |
| Check constraint | A rule the database refuses to break                        |
| Migration        | A versioned SQL file that changes the database structure    |
| Seed data        | Example rows used for development and demos                 |
| Document         | A JSON-like record in MongoDB                               |
| Validator        | A MongoDB rule that rejects badly shaped documents          |
| ER diagram       | A picture showing tables and how they connect               |

## 7. Interview questions

**Why three schemas instead of three databases?**
They need separate ownership but can share one server locally. It keeps setup simple while
still making accidental cross-service writes obvious.

**Why is the unique email index on `lower(email)`?**
So `User@Example.com` and `user@example.com` cannot become two accounts.

**Why is there a separate `job_skills` table?**
Filtering "jobs that need React" with `WHERE skill = 'React'` uses an index. Searching inside
a comma-separated string would be slow and error-prone.

**Why store refresh tokens hashed?**
If the database leaks, an attacker cannot use the tokens to impersonate users.

**Why no foreign key from `applications.seeker_id` to `identity.users`?**
Different schemas and different service owners. The Java service trusts the verified user ID
from the JWT and checks ownership in its API.

**What happens if a migration file changes after it was applied?**
`setup.mjs` compares checksums and fails. The correct fix is a new versioned migration, not
editing history.

**Why is AI history in MongoDB but applications in PostgreSQL?**
Applications need transactions and constraints. AI output is exploratory and changes shape,
so documents avoid constant migrations.

**Why keep a MySQL module at all?**
It demonstrates a second dialect and driver with real queries, without making it a second
production database.

## 8. What is next

Phase 3: Java Spring Boot service with real job CRUD, dynamic search, validation, pagination,
exception handling, Swagger, JUnit and Mockito - using these tables.
