# Diagrams

Source-of-truth diagrams written in Mermaid so they render on GitHub and stay in code review.

**Status:** Phase 2 diagrams created; deployment diagram is added in Phase 16.

| File                    | Shows                                                                        |
| ----------------------- | ---------------------------------------------------------------------------- |
| `erd-postgres.mmd`      | All three PostgreSQL schemas, primary keys, foreign keys and API-level links |
| `erd-mysql.mmd`         | Learning module tables and their one-to-many relationships                   |
| `mongo-collections.mmd` | Document collections, their links to PostgreSQL IDs and their indexes        |

`deployment.mmd` will document the Render topology in Phase 16.

## How to read the PostgreSQL ER diagram

- `||--o{` means "one to zero or many" (a company has many jobs).
- `||--o|` means "one to zero or one" (a user has at most one profile).
- `}o..o{` with "API-level link" means the two IDs are related by application logic, not by
  a database foreign key, because the tables live in different schemas with different owners.
