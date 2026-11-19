# Phase 7 - Jobs and tracker

## Goal in plain words

Phase 6 gave the project a real web shell with login. Phase 7 makes that shell useful: a person
can search real jobs, open details, save a role, apply with a resume URL, then track the
application, write notes and see interview dates. The screens call the Java job service from
Phase 3 with the access token issued by the Node API in Phase 5. There is no mock job data.

## What was built

### 1. A Java-aware HTTP client

`lib/api.ts` already owned the base URL, JSON headers, cookies and the single `ApiRequestError`
shape. Phase 7 adds an optional `baseUrl` to that wrapper so the same error handling works for a
second service. `features/jobs/java-client.ts` supplies `JAVA_BASE_URL` plus the
`Authorization: Bearer <accessToken>` header. `VITE_JAVA_URL` defaults to `http://localhost:8081`.

Auth calls still go to `VITE_API_URL` (`http://localhost:4000`). Job, application, note and
interview calls go to `VITE_JAVA_URL`. Keeping one wrapper means a Java 401 or 404 produces the
same typed error a Node 401 or 404 produces.

### 2. Typed domain contracts

`packages/shared-types/src/index.ts` gains `JOB_STATUSES`, `INTERVIEW_MODES` and
`INTERVIEW_STATUSES`, mirroring the Java enums. `apps/web/src/types/jobs.ts` describes the JSON
shapes returned by Java: `Job`, `PagedJobs`, `Application`, `ApplicationNote`, `Interview` and the
input objects used by POST/PATCH calls. `Role`, `ApplicationStatus`, `WorkMode`, `EmploymentType`
and `ExperienceLevel` are imported from shared types, not re-declared in the app.

### 3. Job search and details

`JobsPage` renders a filter form for keyword, location, work mode, employment type, experience,
salary range and comma-separated skills. `jobs-api.ts` turns those values into Spring-style query
parameters, including repeated `skills=` entries and `page`/`size` for pagination. Results use
`JobCard`, which shows salary, mode, employment type, level and skills without inventing numbers.

`JobDetailsPage` loads one job by id, shows the full description and metadata, offers a save
button to every signed-in role, and shows the apply form only to `JOB_SEEKER`. Applying posts
`jobId`, `seekerId`, `resumeUrl` and `coverLetter` to `/api/applications`; success links to the
tracker. Recruiters and admins see an honest message instead of a disabled form.

### 4. Saved jobs

The Java service already had `saved_jobs` and a repository query, but no list endpoint. Phase 7
adds `GET /api/jobs/saved?userId=...`, maps the saved job ids through `jobRepository.findAllById`
and returns `List<JobResponse>`. The service also adds `listSavedJobs(UUID)` plus a Mockito and a
MockMvc test. `useSavedJobs` keeps the saved ids in React state, calls POST or DELETE
`/api/jobs/{id}/save`, then reloads the list from Java. `SavedJobsPage` renders that list and an
empty state when nothing is saved.

### 5. RBAC changes needed by the UI

Phase 5 protected all non-GET `/api/jobs/**` calls for recruiters and admins. That blocked a seeker
from saving a job, so Phase 7 adds explicit POST/DELETE `/api/jobs/*/save` matchers for all three
roles before the generic write rule. It also lets all three roles read `GET /api/interviews/me`,
while scheduling and interview status updates stay recruiter/admin only. A `SecurityConfigTest`
case proves a seeker can save a job and still cannot create one.

### 6. Tracker, notes and interviews

`TrackerPage` loads `GET /api/applications/me?seekerId=...` and `GET /api/interviews/me?seekerId=...`
in parallel. Application cards link to `ApplicationDetailPage`, where a status select calls
`PATCH /api/applications/{id}/status` and a note form calls `POST /api/applications/{id}/notes`
with `authorId` and `authorRole` from the current session. The interview section shows date,
duration, mode, location/link, notes and status. Recruiters and admins also get a scheduling form
and a status select; seekers get a read-only status pill and an explanation.

### 7. Navigation and dashboard

`routes.tsx` adds five protected routes. `SiteLayout` adds Jobs, Saved and Tracker links next to
Dashboard. `DashboardPage` replaces the Phase 6 "coming later" cards with real action cards that
link to those routes. No counts are shown because the dashboard does not call an aggregation API;
honest links are better than fake numbers.

## Routes added

| Route          | Access        | Purpose                              |
| -------------- | ------------- | ------------------------------------ |
| `/jobs`        | authenticated | Search, filter and paginate jobs     |
| `/jobs/:id`    | authenticated | Job details, save and apply          |
| `/saved`       | authenticated | Saved jobs with unsave               |
| `/tracker`     | authenticated | Applications and interviews          |
| `/tracker/:id` | authenticated | Status updates and application notes |

## Java endpoints used

| Screen           | Endpoint                            | Method        |
| ---------------- | ----------------------------------- | ------------- |
| Jobs             | `/api/jobs?...`                     | GET           |
| Job details      | `/api/jobs/{id}`                    | GET           |
| Save / unsave    | `/api/jobs/{id}/save?userId=...`    | POST / DELETE |
| Saved jobs       | `/api/jobs/saved?userId=...`        | GET           |
| Apply            | `/api/applications`                 | POST          |
| Tracker          | `/api/applications/me?seekerId=...` | GET           |
| Status           | `/api/applications/{id}/status`     | PATCH         |
| Notes            | `/api/applications/{id}/notes`      | GET / POST    |
| Interviews       | `/api/interviews/me?seekerId=...`   | GET           |
| Schedule         | `/api/interviews`                   | POST          |
| Interview status | `/api/interviews/{id}/status`       | PATCH         |

## How a request travels

```text
User clicks Search jobs
  -> JobsPage builds a FilterDraft
  -> jobsApi.searchJobs() builds URLSearchParams
  -> javaFetch() adds JAVA_BASE_URL + Bearer accessToken
  -> apiFetch() adds JSON headers and maps errors
  -> GET http://localhost:8081/api/jobs?query=java&...
  -> Spring Security validates the RS256 token from Node's JWKS
  -> JobController searches PostgreSQL through JPA specifications
  -> PagedResponse<JobResponse> renders as JobCard components
```

Saving follows the same path with `POST /api/jobs/{id}/save`. Applying follows it with
`POST /api/applications`. The Node API is still the identity provider: the web app first gets an
access token from `/api/auth/login` or `/api/auth/refresh`, then uses that token on both services.

## File tour

| File                                                      | Job                                                     |
| --------------------------------------------------------- | ------------------------------------------------------- |
| `apps/web/src/types/jobs.ts`                              | Web-side job, application, note and interview contracts |
| `apps/web/src/lib/format.ts`                              | Salary, date and enum label formatting                  |
| `apps/web/vite.config.ts`                                 | Adds `VITE_JAVA_URL` define                             |
| `apps/web/src/lib/config.ts`                              | Exports `API_BASE_URL` and `JAVA_BASE_URL`              |
| `apps/web/src/lib/api.ts`                                 | Adds optional `baseUrl` to the shared wrapper           |
| `apps/web/src/features/jobs/java-client.ts`               | Bearer-token helper for the Java service                |
| `apps/web/src/features/jobs/jobs-api.ts`                  | Search, details, saved list, save and unsave            |
| `apps/web/src/features/jobs/use-saved-jobs.ts`            | Shared saved state and toggle action                    |
| `apps/web/src/features/jobs/JobCard.tsx`                  | Reusable job summary card                               |
| `apps/web/src/features/jobs/JobsPage.tsx`                 | Filter form, results and pagination                     |
| `apps/web/src/features/jobs/JobDetailsPage.tsx`           | Details, save and apply                                 |
| `apps/web/src/features/jobs/SavedJobsPage.tsx`            | Saved list and empty state                              |
| `apps/web/src/features/tracker/tracker-api.ts`            | Application, note and interview calls                   |
| `apps/web/src/features/tracker/TrackerPage.tsx`           | Application and interview overview                      |
| `apps/web/src/features/tracker/ApplicationDetailPage.tsx` | Status update and notes                                 |
| `services/java-job-service/.../JobController.java`        | Adds `GET /api/jobs/saved`                              |
| `services/java-job-service/.../JobService.java`           | Adds `listSavedJobs(UUID)`                              |
| `services/java-job-service/.../SecurityConfig.java`       | Seeker save and interview read rules                    |
| `apps/web/test/*`                                         | API contract and component tests                        |

## Verification

```bash
npm run typecheck
npm run check
npm run web:typecheck
npm run web:test
npm run web:build
npm run node:test
npm run java:test
```

Result: shared types compile, structure check passes, 31 Jest tests in 13 suites pass, the Vite
production build succeeds, Node tests still pass and the Java Mockito/MockMvc suite passes.
Manual check of the running app:

```bash
cp .env.example .env        # if you have not done it already
npm run db:up               # Docker databases, if not already running
npm run db:setup            # creates identity/engagement/jobs schemas and demo data
npm run node:run            # identity + JWKS on :4000
npm run java:run            # jobs, applications and interviews on :8081
npm run web:dev             # web app on :5173
```

Open `http://localhost:5173`, register or sign in, then open `/jobs`. Without the databases and
backends the shell still starts, but the job screens honestly show an error or empty state:
there is no fake in-browser job catalogue. You can confirm the app is being served with:

```bash
curl -I http://localhost:5173
```

## Interview Q&A

**1. Why call Java directly instead of adding a Node proxy?**
The architecture already gives Java ownership of jobs and applications, and the web app already
has the access token. A proxy would add another hop without adding validation. Phase 8 uses the
Node API as a GraphQL BFF for aggregated reads, not to replace demonstrated REST writes.

**2. Why does `apiFetch` take an optional base URL?**
Primarily, the error shape should not change when the target service changes. One wrapper keeps
`Content-Type`, credentials, 204 handling, `ApiRequestError` and message extraction identical for
Node and Java calls.

**3. Why use repeated `skills=` parameters?**
Spring can bind `Set<String>` from repeated query parameters. Sending `skills=Java&skills=Spring`
matches the existing `JobSearchRequest` without inventing a comma parser in Java.

**4. Why add a saved-jobs endpoint instead of using local storage?**
Saved jobs belong to the user account and must survive a device change. The database table and
repository query already existed; exposing them as a read endpoint is the honest completion of the
feature.

**5. Why did RBAC need a change?**
Saving is a job-seeker action but lives under `/api/jobs/**`. The Phase 5 generic rule allowed only
recruiters and admins to POST there. A narrow matcher for `/api/jobs/*/save` lets seekers save
without opening job creation or deletion.

**6. Why can seekers read interviews but not schedule them?**
The tracker promises interview dates. Reading `/api/interviews/me` with the seeker's own id is safe
within this phase's trust model and makes the date visible. Scheduling and status changes remain
recruiter/admin operations because they change another person's workflow.

**7. Why show status pills instead of counts on the dashboard?**
There is no aggregation endpoint yet. Showing "3 applications" from a single page call would mean
extra fetching or fake numbers. Links are truthful and Phase 8 can later replace them with Apollo
queries.

**8. What is still deferred?**
Ownership checks that derive the seeker/user id from the JWT instead of the query string, refresh
retry on an expired Java-bound access token, recruiter admin screens, resume uploads, GraphQL and
mobile clients. These are deliberate Phase 14/8/10/11+ items.

## Not in this phase

GraphQL/Apollo dashboard, resume upload and AI scoring, recruiter/admin job management screens,
notifications, analytics, native mobile apps and production deployment.

## Next phase

Phase 8 adds a GraphQL schema and Apollo Client queries for aggregated dashboard reads on top of
the REST screens that are now real.
