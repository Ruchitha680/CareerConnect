# MySQL

Used only for a **separate learning/demo module**, never as a duplicate production store.

**Phase:** 2 (schema), 4 (Node learning module)

## Module: interview question bank

A small, self-contained dataset that teaches SQL through a different dialect:

- `technologies` (id, name)
- `questions` (id, technology_id, level, prompt)
- `answers` (id, question_id, sample_answer)
- `resources` (id, technology_id, title, url)

Why MySQL here:

- Demonstrates a second relational engine, its dialect differences and its driver.
- Keeps the exercise isolated so it cannot corrupt core platform data.
- Demonstrates joins, grouping, pagination and indexes with real queries.

## Migrations

Knex migrations under `migrations/`, run by the Node API's learning module.
