# MongoDB

Stores AI-generated and document-analysis history. This data is document-shaped and
evolves quickly, which is why it is not forced into relational tables.

**Phase:** 2 (collections/indexes), 9 (written by the Python service)

## Collections

| Collection           | Contents                                                      |
| -------------------- | ------------------------------------------------------------- |
| `resume_analyses`    | extracted skills, score breakdown, suggestions, target job id |
| `interview_sessions` | generated questions, submitted answers, evaluations, scores   |
| `prep_contents`      | reusable generated question sets per technology and job role  |

## Indexes

- `resume_analyses`: `{ userId: 1, createdAt: -1 }`
- `interview_sessions`: `{ userId: 1, createdAt: -1 }`, `{ tech: 1 }`
- `prep_contents`: `{ tech: 1, level: 1 }`

## Rules

- Every document has `userId` (string UUID from Postgres) and `createdAt`.
- No personal credentials or resume binaries are stored here; files live in storage.
- `init/` scripts create collections and indexes for local development.
