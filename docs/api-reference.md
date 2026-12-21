# API and GraphQL reference

CareerConnect exposes three public service URLs:

| Service | Local URL               | Render service            |
| ------- | ----------------------- | ------------------------- |
| Node    | `http://localhost:4000` | `careerconnect-node-api`  |
| Java    | `http://localhost:8081` | `careerconnect-java-jobs` |
| Python  | `http://localhost:8000` | `careerconnect-python-ai` |

The web app talks to Node and Java directly. Node also proxies AI calls and aggregates Java data
through GraphQL. Java and Python validate Node's RS256 access tokens using Node's JWKS endpoint.

## Authentication

- Sign in with `POST /api/auth/login`; the access token is returned in the JSON body and the
  refresh token is set as an HTTP-only cookie.
- Send `Authorization: Bearer <access-token>` on protected routes.
- Refresh with `POST /api/auth/refresh`; rotation revokes the old token family on reuse.
- Roles are `JOB_SEEKER`, `RECRUITER` and `ADMIN`.
- The public key is available at `GET /.well-known/jwks.json`.

## Error shapes

Node and GraphQL return:

```json
{
  "error": {
    "code": "RATE_LIMITED",
    "message": "Too many requests",
    "requestId": "req_123",
    "details": {}
  }
}
```

Java returns:

```json
{
  "timestamp": "2026-01-01T00:00:00Z",
  "status": 404,
  "error": "Not Found",
  "message": "Job not found",
  "path": "/api/jobs/999"
}
```

`429` responses include `Retry-After` in seconds.

## Node REST

All paths are relative to the Node base URL.

| Method | Path                                      | Purpose                               |
| ------ | ----------------------------------------- | ------------------------------------- |
| GET    | `/health`                                 | Liveness probe                        |
| POST   | `/api/auth/register`                      | Create account                        |
| POST   | `/api/auth/verify-email`                  | Verify email token                    |
| POST   | `/api/auth/login`                         | Issue access token and refresh cookie |
| POST   | `/api/auth/refresh`                       | Rotate refresh token                  |
| POST   | `/api/auth/forgot-password`               | Request reset token                   |
| POST   | `/api/auth/reset-password`                | Reset password and revoke sessions    |
| POST   | `/api/auth/logout`                        | Revoke current refresh session        |
| GET    | `/api/auth/me`                            | Current identity                      |
| GET    | `/api/profiles/:id`                       | Read profile                          |
| PUT    | `/api/profiles/:id`                       | Replace profile                       |
| GET    | `/api/notifications`                      | List notifications                    |
| GET    | `/api/notifications/unread-count`         | Unread count                          |
| GET    | `/api/notifications/analytics`            | Admin notification analytics          |
| PATCH  | `/api/notifications/read-all`             | Mark all read                         |
| PATCH  | `/api/notifications/:id/read`             | Mark one read                         |
| POST   | `/api/notifications/device-tokens`        | Register Expo push token              |
| DELETE | `/api/notifications/device-tokens/:token` | Remove push token                     |
| POST   | `/api/notifications/events`               | Record engagement event               |
| POST   | `/api/notifications/reminders/sync`       | Generate interview reminders          |
| POST   | `/api/resumes/analyse`                    | Upload PDF for analysis               |
| GET    | `/api/resumes`                            | List current user's analyses          |
| GET    | `/api/resumes/:id`                        | Read one analysis                     |
| GET    | `/api/resumes/:id/file`                   | Download stored PDF                   |
| POST   | `/api/interviews/questions`               | Generate interview questions          |
| GET    | `/api/interviews`                         | List interview sessions               |
| GET    | `/api/interviews/:id`                     | Read one session                      |
| POST   | `/api/interviews/:id/answers`             | Submit an answer for evaluation       |

## Java REST

Swagger UI is at `/swagger-ui.html` and the OpenAPI document is at `/v3/api-docs`.

| Method | Path                                     | Purpose                             |
| ------ | ---------------------------------------- | ----------------------------------- |
| GET    | `/api/companies`                         | List companies                      |
| POST   | `/api/companies`                         | Create company                      |
| GET    | `/api/companies/:id`                     | Read company                        |
| GET    | `/api/companies/:id/reviews`             | List company reviews + average      |
| POST   | `/api/companies/:id/reviews`             | Submit a company review             |
| PUT    | `/api/companies/:id/reviews/me`          | Update my company review            |
| DELETE | `/api/companies/:id/reviews/me`          | Delete my company review            |
| GET    | `/api/recruiters`                        | List recruiters                     |
| POST   | `/api/recruiters`                        | Create recruiter                    |
| GET    | `/api/recruiters/:id`                    | Read recruiter                      |
| GET    | `/api/jobs`                              | Search jobs with filters/pagination |
| GET    | `/api/jobs/saved`                        | List saved jobs                     |
| GET    | `/api/jobs/:id`                          | Read job                            |
| POST   | `/api/jobs`                              | Create job                          |
| PUT    | `/api/jobs/:id`                          | Update job                          |
| DELETE | `/api/jobs/:id`                          | Delete job                          |
| POST   | `/api/jobs/:id/save`                     | Save job                            |
| DELETE | `/api/jobs/:id/save`                     | Unsave job                          |
| POST   | `/api/applications`                      | Apply to job                        |
| GET    | `/api/applications/me`                   | My applications                     |
| PATCH  | `/api/applications/:id/status`           | Update application stage            |
| POST   | `/api/applications/:id/notes`            | Add note                            |
| GET    | `/api/applications/:id/notes`            | List notes                          |
| POST   | `/api/interviews`                        | Schedule interview                  |
| GET    | `/api/interviews/me`                     | My interviews                       |
| PATCH  | `/api/interviews/:id/status`             | Update interview status             |
| GET    | `/api/recruiter/workspace`               | Recruiter summary                   |
| GET    | `/api/recruiter/postings`                | Recruiter postings                  |
| POST   | `/api/recruiter/postings`                | Create draft posting                |
| PATCH  | `/api/recruiter/postings/:id/status`     | Publish/close posting               |
| GET    | `/api/recruiter/applications`            | Owner-scoped applicants             |
| PATCH  | `/api/recruiter/applications/:id/status` | Update applicant stage              |
| GET    | `/api/recruiter/applications/:id/resume` | Authorized resume reference         |
| GET    | `/api/recruiter/interviews`              | Recruiter interviews                |
| POST   | `/api/recruiter/interviews`              | Schedule recruiter interview        |
| PATCH  | `/api/recruiter/interviews/:id/status`   | Update recruiter interview          |
| GET    | `/api/admin/analytics`                   | Admin analytics                     |
| GET    | `/api/admin/jobs`                        | Jobs for moderation                 |
| PATCH  | `/api/admin/jobs/:id/status`             | Publish/close moderated job         |

`GET /api/jobs` accepts `query`, `location`, `workMode`, `employmentType`, `experienceLevel`,
`minSalary`, `maxSalary`, `skills`, `companyId`, `page`, `size` and `sort`.

`GET /api/companies/:id/reviews` returns `{ companyId, averageRating, reviewCount, reviews }`
with reviews newest first. `POST /api/companies/:id/reviews` accepts
`{ rating (1-5), title, body }` and uses the authenticated user as the reviewer (one review per seeker/company). `PUT /api/companies/:id/reviews/me` updates the current user's review. `DELETE /api/companies/:id/reviews/me` removes the current user's review.

## Python REST

| Method | Path                          | Purpose               |
| ------ | ----------------------------- | --------------------- |
| GET    | `/health`                     | Liveness probe        |
| POST   | `/api/resumes/analyse`        | Analyse uploaded PDF  |
| GET    | `/api/resumes`                | Private history list  |
| GET    | `/api/resumes/:id`            | Private history item  |
| GET    | `/api/resumes/:id/file`       | Private uploaded file |
| POST   | `/api/interviews/questions`   | Generate questions    |
| GET    | `/api/interviews`             | Private session list  |
| GET    | `/api/interviews/:id`         | Private session item  |
| POST   | `/api/interviews/:id/answers` | Evaluate an answer    |

These are internal implementation routes for the Node BFF. Clients should normally call the
matching `/api/...` paths on Node.

## GraphQL

Endpoint: `GET /graphql` or `POST /graphql` on the Node base URL. Authentication is required.

Example request:

```bash
curl -X POST https://careerconnect-node-api.onrender.com/graphql \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <access-token>' \
  -d '{"query":"query { dashboard { savedJobs { id title } applications { id status } } }"}'
```

Queries:

| Query                                                                | Purpose                     |
| -------------------------------------------------------------------- | --------------------------- |
| `me`                                                                 | Current profile             |
| `dashboard`                                                          | Aggregated seeker dashboard |
| `jobs(filters: JobFiltersInput)`                                     | Job search                  |
| `job(id: ID!)`                                                       | Job detail                  |
| `savedJobs`                                                          | Saved jobs                  |
| `applications`                                                       | My applications             |
| `interviews`                                                         | My interviews               |
| `recruiterWorkspace(recruiterId: ID!)`                               | Recruiter summary           |
| `recruiterPostings(recruiterId: ID!, status: JobStatus)`             | Recruiter postings          |
| `applicants(recruiterId: ID!, jobId: ID, status: ApplicationStatus)` | Applicants                  |
| `resumeAccess(applicationId: ID!)`                                   | Authorized resume reference |
| `recruiterInterviews(recruiterId: ID!)`                              | Recruiter interviews        |
| `adminAnalytics`                                                     | Admin analytics             |
| `moderatedJobs(status: JobStatus)`                                   | Jobs for moderation         |
| `notifications(limit: Int = 50)`                                     | Notification inbox          |
| `notificationUnreadCount`                                            | Unread count                |
| `engagementAnalytics`                                                | Event analytics             |

Mutations:

| Mutation                                                            | Purpose                    |
| ------------------------------------------------------------------- | -------------------------- |
| `updateMyProfile(input: ProfileInput!)`                             | Update profile             |
| `saveJob(id: ID!)` / `unsaveJob(id: ID!)`                           | Save/unsave job            |
| `applyToJob(input: ApplyToJobInput!)`                               | Apply to job               |
| `updateApplicationStatus(id: ID!, status: ApplicationStatus!)`      | Seeker status update       |
| `addApplicationNote(id: ID!, input: NoteInput!)`                    | Add note                   |
| `scheduleInterview(input: InterviewInput!)`                         | Schedule interview         |
| `updateInterviewStatus(id: ID!, status: InterviewStatus!)`          | Update interview           |
| `createJobPosting(input: JobPostingInput!)`                         | Create draft posting       |
| `setJobPostingStatus(id: ID!, status: JobStatus!)`                  | Change posting status      |
| `updateApplicantStatus(id: ID!, status: ApplicationStatus!)`        | Recruiter applicant stage  |
| `scheduleRecruiterInterview(input: InterviewInput!)`                | Recruiter interview        |
| `updateRecruiterInterviewStatus(id: ID!, status: InterviewStatus!)` | Recruiter interview update |
| `moderateJob(id: ID!, status: JobStatus!)`                          | Admin moderation           |
| `markNotificationRead(id: ID!)`                                     | Mark one read              |
| `markAllNotificationsRead`                                          | Mark all read              |
| `registerDeviceToken(token: String!, platform: String!)`            | Push registration          |
| `recordActivityEvent(eventType: String!, metadata: String)`         | Engagement event           |

Validation errors use stable `extensions.code` values such as `BAD_REQUEST`, `FORBIDDEN` and
`RATE_LIMITED`, so clients do not have to parse message text.
