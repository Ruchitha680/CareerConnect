# @careerconnect/shared-types

TypeScript contracts shared by the web app, React Native app and Node API.

## Why

The UI and the API must agree on the same role names, statuses and pagination shape.
Duplicating these strings in many files causes silent bugs. This package is the single
source of truth.

## Contents

| Export                                          | Used by                    |
| ----------------------------------------------- | -------------------------- |
| `Role`, `ROLES`                                 | Auth, RBAC, dashboards     |
| `AuthUser`, `LoginResponse`, `RegisterInput`    | Web + mobile auth          |
| `ApplicationStatus`, `APPLICATION_STATUSES`     | Tracker, recruiter screens |
| `EmploymentType`, `WorkMode`, `ExperienceLevel` | Job search filters         |
| `Job`, `JobFilters`, `PagedJobs`                | Web + mobile job search    |
| `Application`, `Interview`, notes               | Web + mobile tracker       |
| `ResumeAnalysis`, `InterviewSession`, AI types  | Web + mobile resume/AI     |
| `ApiError`                                      | HTTP + GraphQL error shape |
| `Page<T>`                                       | Paginated REST responses   |

## Commands

```bash
npm run typecheck --workspace @careerconnect/shared-types
npm run build --workspace @careerconnect/shared-types
```

Kept intentionally small: add a type only when at least two services use it.
