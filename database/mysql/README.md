# MySQL

Used only for a **separate learning/demo module**, never as a duplicate production store.

**Status:** Phase 2 implemented; the Node API exposes the module in Phase 4.

## Module: interview question bank

A small, self-contained dataset that teaches SQL through a different dialect:

- `technologies` (id, name, slug)
- `questions` (id, technology_id, level, prompt)
- `answers` (id, question_id, sample_answer, explanation)
- `resources` (id, technology_id, title, url)

## Files

| File                                 | Purpose                                                       |
| ------------------------------------ | ------------------------------------------------------------- |
| `migrations/V1__learning_module.sql` | Four tables, foreign keys and indexes                         |
| `seed/01_seed.sql`                   | Demo technologies, questions, answers and resource links      |
| `verify.mjs`                         | Checks tables, foreign keys, seed rows and a three-table JOIN |

## Commands

The database itself is created by Docker Compose (`careerconnect_learning`).

```bash
npm run db:up             # start MySQL on host port 3307 (Docker must be running)
docker compose -f infrastructure/docker/docker-compose.yml exec -T mysql \
  mysql -uroot -proot_dev_only careerconnect_learning \
  < database/mysql/migrations/V1__learning_module.sql
docker compose -f infrastructure/docker/docker-compose.yml exec -T mysql \
  mysql -uroot -proot_dev_only careerconnect_learning \
  < database/mysql/seed/01_seed.sql
npm run db:mysql:verify
```

## Why MySQL here

- Demonstrates a second relational engine, its dialect (`ENUM`, `AUTO_INCREMENT`,
  `INSERT IGNORE`) and its Node driver.
- Keeps the exercise isolated so it cannot corrupt core platform data.
- Provides real joins and indexes to practise SQL without duplicating production tables.
