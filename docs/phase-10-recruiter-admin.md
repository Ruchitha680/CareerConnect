# Phase 10 - Recruiter and admin

Phase 10 adds the hiring-side workspace. Job seekers keep the Phase 7-9 flows; recruiters get
tools to manage postings and candidates, and admins get moderation plus a simple analytics view.

## What changed, in order

1. **Java job service**
   - Added `/api/recruiter/**` endpoints for a workspace summary, postings, applicants, resume
     access, application stages and interviews.
   - Added `/api/admin/**` endpoints for analytics, reported-job moderation and status changes.
   - Every recruiter endpoint resolves the JWT subject to the recruiter record and rejects another
     recruiter's data. Admin requests can bypass recruiter ownership.
   - Added `403` handling, repository queries for owner-scoped lists and a small `ResumeAccess`
     response that exposes the stored reference only after an ownership check.

2. **Node BFF**
   - `JavaService` gained typed methods for the new Java endpoints.
   - GraphQL gained recruiter queries and mutations plus admin analytics/moderation operations.
   - Role guards in the resolvers return `FORBIDDEN` before any upstream call for the wrong role.
   - Zod validates new job posting input and all UUID/status values.

3. **Web app**
   - Added `RequireRole` so recruiter and admin pages are not only hidden in navigation; they are
     protected at the route level.
   - Added recruiter dashboard, postings, applicants and interviews pages.
   - Added admin moderation and analytics pages.
   - Added role-aware navigation links and Apollo documents/hooks in `features/graphql/workspace.ts`.

4. **Docs and checks**
   - Roadmap, README and docs index now mark Phase 10 complete.
   - `check-structure` requires the new phase note and feature files.

## How the flow works

- A recruiter signs in, opens `/recruiter`, and the web app asks the Node BFF for
  `recruiterWorkspace(recruiterId)`.
- Node forwards the bearer token to Java. Java compares the `recruiterId` with the recruiter row
  linked to the JWT subject.
- The recruiter creates a draft posting, publishes it, reviews applicants, opens an authorized
  resume reference, moves candidates between stages and schedules interviews.
- An admin opens `/admin/moderation`, reviews reported jobs and publishes or closes them.
  `/admin/analytics` shows simple counts from the jobs database.

## Edge cases covered

- Job seekers cannot call recruiter or admin GraphQL operations.
- Recruiters cannot call admin analytics or moderation.
- A recruiter cannot use another recruiter's `recruiterId`, job, application or interview.
- Admin can access workspace data without owning the recruiter profile.
- Missing resumes return `400` instead of a broken link.
- Moderation cannot set a job to `DRAFT` or `REPORTED`; it can only publish or close.
- Empty applicant, posting, interview and moderation lists show friendly empty states.
- Invalid job posting payloads stop at Zod validation and never reach Java.

## Tests

- Java: owner-scope service tests, admin analytics/moderation tests and active-filter security tests.
- Node: GraphQL tests for recruiter analytics, admin-only analytics, posting validation and
  moderation calls.
- Web: role-guard tests and Apollo-backed page tests for the recruiter dashboard, postings and
  admin analytics.

## How to verify

```bash
npm run java:test
npm run node:typecheck
npm run node:test
npm run web:typecheck
npm run web:test
npm run check
```

## Interview notes

**Why keep recruiter ownership in Java?** BFF role checks stop the wrong role, but Java owns the
job/application rows. Checking ownership next to the data prevents a caller from editing another
recruiter's records even if the UI is bypassed.

**Why simple analytics?** Phase 13 adds the full charts and notification analytics. Phase 10 only
needs trustworthy counts, so the counts come from the existing Java repositories and stay easy to
test.

**Why a resume reference instead of file bytes?** Applications store a resume URL. Phase 10 checks
who is allowed to see that reference and returns it with a short lifetime; the file bytes stay with
the storage/AI layer instead of being copied into the job service.
