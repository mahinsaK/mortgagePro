# Application structure

MortgagePro is one Next.js application. Keep code beside the feature that owns it. Add a new directory when it contains working code, not as a placeholder for a possible future product area.

| Location | Responsibility |
| --- | --- |
| `src/app` | Routes, layouts, route handlers, and page composition. A route should delegate business work to a feature or shared server service. |
| `src/features/<feature>/components` | UI owned by one feature. |
| `src/features/<feature>/domain` and `lib` | Validation, calculations, and rules that do not read sessions or call external services. |
| `src/features/<feature>/server` | Server actions, queries, and orchestration for that feature. |
| `src/components` | UI used across several features, including the portal shell. |
| `src/server` | Shared server-only infrastructure: authentication, tenant-scoped data access, Appwrite clients, and cross-feature helpers. |
| `src/shared` and `src/lib` | Cross-feature types and small utilities. Move a helper here only when more than one feature needs it. |
| `scripts` | Database setup and operational scripts; `scripts/appwrite-schema-definition.mjs` is the current schema source. |

## Boundaries

- Put new lending behavior in the existing `src/features` tree. Do not create a parallel `src/modules` tree. A future reorganization should move real code and its callers in reviewable steps.
- Keep domain code independent of Next.js, Appwrite, browser APIs, and UI components. A feature's server layer may call its domain layer and shared server infrastructure.
- Treat `src/app` as an entry point. Lender-only routes belong under the protected `src/app/(portal)` layout. Route groups do not appear in URLs or grant authorization on their own.
- Every server action and route handler must verify the current principal and tenant ownership. A protected layout is a navigation boundary, not a substitute for authorization at a data operation.
- Create an admin route only with an explicit admin identity and authorization check. Do not expose a future admin page as a public placeholder.
- Add user-facing routes when they have useful behavior. Keep unfinished accounting, billing, reporting, and audit ideas in the roadmap until implementation begins.
- Keep financial calculations, payment rules, deletion behavior, and permissions behind their existing review requirements in `AGENTS.md`.

## Moving an existing feature

For a genuine restructuring, choose one feature, move its working code and tests, update imports, run type checks and focused tests, then build. Remove its old directory only after the new path serves the same routes. Avoid a repository-wide rename that makes functional changes hard to review.

See [backend documentation](backend/README.md) for the current request and data flows and [core schema proposal](backend/core-schema-proposal.md) for planned database changes.
