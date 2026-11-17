# MongoDB

Stores AI-generated and document-analysis history. This data is document-shaped and evolves
quickly, which is why it is not forced into relational tables.

**Status:** Phase 2 implemented; the Python service writes to these collections in Phase 9.

## Files

| File                     | Purpose                                                           |
| ------------------------ | ----------------------------------------------------------------- |
| `init/01_collections.js` | Creates three collections with JSON Schema validators and indexes |
| `seed/01_seed.js`        | Inserts one demo document per collection; safe to re-run          |
| `verify.js`              | Checks collections, indexes, validators and history queries       |

## Collections

| Collection           | Contents                                                      |
| -------------------- | ------------------------------------------------------------- |
| `resume_analyses`    | extracted skills, score breakdown, suggestions, target job id |
| `interview_sessions` | generated questions, submitted answers, evaluations, scores   |
| `prep_contents`      | reusable generated question sets per technology and level     |

## Indexes

| Collection           | Index                                             | Why                                          |
| -------------------- | ------------------------------------------------- | -------------------------------------------- |
| `resume_analyses`    | `{ userId: 1, createdAt: -1 }`                    | Show a user's newest analyses first          |
| `resume_analyses`    | `{ targetJobId: 1 }`                              | Find analyses for a job                      |
| `resume_analyses`    | `{ userId: 1, fileName: 1, createdAt: 1 }` unique | Prevent duplicate uploads being seeded twice |
| `interview_sessions` | `{ userId: 1, createdAt: -1 }`                    | Preparation history                          |
| `interview_sessions` | `{ category: 1 }`                                 | Filter by Java, React, HR, etc.              |
| `interview_sessions` | `{ userId: 1, category: 1, createdAt: 1 }` unique | One active session per category in the demo  |
| `prep_contents`      | `{ cacheKey: 1 }` unique                          | Cache generated question sets                |
| `prep_contents`      | `{ tech: 1, level: 1 }`                           | Find cached content by technology            |

## Commands (from the repository root)

```bash
npm run db:mongo:init
npm run db:mongo:seed
npm run db:mongo:verify
```

These use `mongosh` on the default local MongoDB (`localhost:27017`). For the Docker Compose
container on port `27018`, run the same files with an explicit URI, for example:

```bash
mongosh "mongodb://localhost:27018" --file database/mongodb/init/01_collections.js
```

## Rules

- Every document has `userId` (a UUID string from the `identity.users` table) and `createdAt`.
- No passwords, tokens or resume binaries are stored here; files live in storage.
- Validators reject documents that miss required fields or have a score outside 0–100.
