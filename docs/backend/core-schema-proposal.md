# MortgagePro core data model proposal

**Status:** Design proposal only. No database, financial rule, permission, or application behavior changes are included here.

This proposal covers the core lending records first. SMS, security telemetry, applications, notifications, attachments, schedules, and reporting tables can be reviewed after the core model is agreed.

## Recommendation

Keep the current Appwrite database running while designing and testing a versioned migration. Its tenant-scoped server access, indexes, and transactional payment recording are useful pilot foundations. The immediate limitation is the **data model and query patterns**, not proof that Appwrite cannot handle more rows.

For a long-lived product with multiple lender staff, financial audit requirements, and increasingly complex reporting, use **PostgreSQL for the transactional core** and keep Appwrite Auth if its identity flows remain useful. PostgreSQL gives the core model foreign keys, composite tenant constraints, exact monetary types, SQL joins and aggregates, and migration tooling. Staying on Appwrite is also viable: current TablesDB supports relationships, transactions, joins, and aggregates on SQL-backed databases. Either route needs the same domain decisions and a careful migration. Do not switch engines merely to add fields.

## Findings in the current implementation

The live database has 12 collections, and their column names match `scripts/appwrite-schema-definition.mjs`. The five core collections are `lenders`, `borrowers`, `collectors`, `loans`, and `payments`.

| Current design | Why it becomes limiting |
| --- | --- |
| One `lenders` record maps to one Appwrite Auth user. Registration sets the Auth user's name to `company_name`. | A company and its owner are different entities. There is no person's full name, and a second staff member has no membership model. |
| Lender and collector phone/address details are serialized into `contact_info` strings. | Individual fields cannot be validated, indexed, or changed independently without parsing and rewriting the whole value. |
| `loans.amount`, `payments.amount`, and balances are floats. | Financial values require exact storage and a verified conversion path. Existing `loans.amount` represents total repayable, not a separately stored principal. |
| `loans` has one amount and rate, with no immutable terms snapshot. | The original loan terms and later amendments cannot be reliably distinguished. Interest basis and repayment frequency are not persisted. |
| A payment is transactionally created with an updated loan balance, but payment deletion removes the historical row. | Correction history and actor attribution are lost. Loan edits also update the balance outside that payment transaction. |
| Dashboard collection totals load and sum up to 5,000 payment rows; several exports and lookups are similarly capped. | Results may become incomplete as volume grows. Offset pagination also gets slower at deep pages. |
| Several searches copy borrower information into `loans.search_text`. | A borrower edit can require updating many loans, and the current refresh is bounded to 5,000. |

These are design and scale risks, not evidence that current balances are wrong. Changing financial calculations or existing payment behavior requires a separate reviewed implementation.

## Core model

Use a stable UUID/opaque ID for every entity, `created_at` and `updated_at` timestamps where records change, and `workspace_id` on every lender-owned row. The database and server must both prevent references across workspaces. Names and phone numbers are not unique identifiers.

### 1. `lender_workspaces` (business, replacing the role of `lenders`)

| Field | Rule |
| --- | --- |
| `id` | Stable primary key; preserve a mapping from existing lender IDs. |
| `display_name` | Required name shown in the product. |
| `legal_name` | Distinct from display name; collect before formal approval if the business needs it. Never infer it from an existing company name. |
| `business_email`, `business_phone_e164` | Structured contact fields; business email can differ from the owner's login email. |
| `address_line_1`, `address_line_2`, `city`, `region`, `postal_code`, `country_code` | Structured business address; require only what the actual onboarding process needs. |
| `timezone`, `default_currency` | Defaults for new operations; use `Asia/Colombo` and `LKR` for the current Sri Lankan workflow. A later setting change must not re-denominate historical loans. |
| `status`, `approved_at`, `created_at`, `updated_at` | Explicit onboarding and account lifecycle. Keep approval actor/reason in an audit record. |

### 2. `user_profiles` and `workspace_memberships` (people and access)

`user_profiles`: `id`, `auth_user_id` (unique), `full_name` (required for new applicants), `email`, optional `phone_e164`, `status`, timestamps. Appwrite Auth remains the authority for authentication and password state; a mirrored email needs a defined synchronization rule.

`workspace_memberships`: `id`, `workspace_id`, `user_profile_id`, `role`, `status`, `joined_at`, timestamps. Unique on `(workspace_id, user_profile_id)`. Start with one owner, but this avoids embedding the assumption that one user always equals one lender business. Define additional roles only when the product needs them.

**Registration change:** collect both **contact person's full name** and **company name**. Set the Auth display name to the person name, and store the company name on the workspace. Existing Auth names currently contain company names, so existing owner names must be requested from those users; they cannot be backfilled truthfully.

### 3. `borrowers`

`id`, `workspace_id`, `full_name` (required), optional `business_name`, optional `phone_e164` and `email`, structured address, `status`, `created_by_user_id`, timestamps. Keep a borrower as a person for the current workflow; decide separately whether the product will lend to legal entities. Do not make a national identity number mandatory without a defined operational need, retention policy, and access controls.

The current `borrowers.name` and Add borrower form already collect the person's name. A migration can map `name` to `full_name`; it must preserve all existing IDs and loan references.

### 4. `collector_profiles`

`id`, `workspace_id`, `full_name`, optional `phone_e164`, optional `service_area`, `status`, timestamps, and a stable login handle during transition. A future `user_profile_id` can link a collector to the common identity/membership model. Existing collector authentication and session revocation need their own migration; this schema proposal does not change them.

### 5. `loans`

`id`, `workspace_id`, `borrower_id`, a human-readable `loan_number` unique **within a workspace**, `currency`, `principal_minor`, `total_repayable_minor`, `installment_minor`, `start_on`, `due_on`, `status`, `created_by_user_id`, `created_at`, `updated_at`. Store the agreed calculation method, rate basis/value, repayment interval, and terms version **once their business meanings are approved**. Do not reinterpret the existing `amount` or `interest_rate` silently.

Loan terms should be preserved as issued. If terms change later, record an amendment with actor, reason, and effective date instead of overwriting the original agreement. Keep a fast balance projection (`total_paid_minor`, `outstanding_minor`, and version) on the loan or in a one-to-one `loan_balances` table. That projection is derived data and must be rebuildable from posted payments and reversals.

### 6. `payments` and corrections

`id`, `workspace_id`, `loan_id`, `amount_minor`, `currency`, `effective_on` (the lender's business date), `recorded_at` (actual UTC instant), `method`, `recorded_by_user_id`, nullable `collector_profile_id`, optional external reference, `idempotency_key`, and timestamps. Require a positive amount for a posted payment and a unique `(workspace_id, idempotency_key)`. The collector reference must be nullable when an authorized lender records a payment directly.

Posted payments must not be hard-deleted. A correction should append a reversal referencing the original payment, with actor and reason, and update the balance projection in the **same transaction**. Preserve the original and reversal in statements and audit exports. The exact correction and allocation rules need a separate product decision before implementation.

### 7. `audit_events` (core operational record)

Record `workspace_id`, actor ID/type, action, entity type/ID, request ID, timestamp, reason, and a small sanitized change summary for approval, term amendment, correction, and access changes. Avoid passwords, session tokens, full message contents, and unnecessary borrower personal data in this table.

## Relationships and constraints

```text
user_profiles 1 ── * workspace_memberships * ── 1 lender_workspaces
lender_workspaces 1 ── * borrowers 1 ── * loans 1 ── * payments
lender_workspaces 1 ── * collector_profiles
```

- Enforce that a loan's borrower belongs to the same workspace, and a payment's loan and collector belong to that workspace. In PostgreSQL, use composite foreign keys/unique keys containing `workspace_id`; in Appwrite, keep server-side tenant checks and test every cross-tenant path.
- Restrict deletion of borrowers with loans, loans with payments, and identities referenced by financial history. Archive/deactivate instead.
- Use database check/unique constraints for positive amounts, supported states, loan numbers, and idempotency keys where the selected engine supports them. Validate again at the server boundary.
- Store money as **integer minor units** (for LKR, rupees × 100) with a currency code on each loan/payment. Use database `BIGINT` and application `bigint` or verified safe integers; do not use JavaScript floats as the financial source of truth.

## Read and write strategy

| Operation | Target approach |
| --- | --- |
| Borrower, loan, payment lists | Tenant-filtered, stable `(created_at, id)` ordering; cursor pagination for deep or changing lists; select only displayed fields. Ask for exact totals only where the UI needs them. |
| Loan/payment display names | Join or batch fetch the needed borrowers/collectors for one page. Current code already batches lookups; avoid adding per-row requests. |
| Today's collection and portfolio metrics | Aggregate amounts/counts in the database or maintain a verified daily summary projection. Do not fetch a capped set of payments and sum it in application memory. |
| Exports | Stream/cursor through all matching rows or produce a background export. Never silently stop at 5,000 records. |
| Search | Index normalized fields used by real search screens. Prefer a join/search projection with a defined refresh path over copying borrower data into every loan indefinitely. |
| Payment posting/correction | Preserve the existing idempotency and transaction discipline. Commit payment/reversal, balance update, and audit record together; retry conflicts safely. |
| Registration and settings | Validate/normalize once, write structured columns, use explicit approval state, and record who changed material business details. |

Start indexes from observed query shapes: `(workspace_id, created_at DESC, id DESC)` for lists; `(workspace_id, status, created_at DESC)` for status views; `(workspace_id, borrower_id, created_at DESC)` for loans; `(workspace_id, loan_id, effective_on DESC, id DESC)` and `(workspace_id, effective_on DESC, id DESC)` for payments; unique `(workspace_id, loan_number)` and `(workspace_id, idempotency_key)`. Verify with production-like query plans and latency before adding more. Every extra index also increases write work.

## Migration sequence

1. **Agree on meanings:** owner versus company identity, legal versus display name, whether borrowers may be businesses, interest/rate basis, payment correction policy, and who may record payments.
2. **Inventory and protect:** take a restorable backup, count records and relationships, pin schema version, and create a staging copy. Add explicit migration checks for tenant isolation and all existing balances.
3. **Add identity/contact fields:** add nullable columns and new profile/membership records; update new registration to require a real person's name; prompt existing owners to provide it. Parse existing contact JSON into structured fields with reconciliation, preserving the original until verified.
4. **Migrate money without changing values:** add minor-unit columns, dual-write, backfill with explicit exception reports for non-cent values, compare every loan to its payment history, and cut reads over behind a flag. Do not discard floats until parity is proven.
5. **Introduce correction history:** move from deletion to reversal in a separate approved change. Backfill unknown historical actors as `unknown`, not as the current owner.
6. **Fix scale paths:** replace capped dashboard/export reads, add cursor pagination and measured indexes, then migrate the transactional core to PostgreSQL if the product's reporting and audit needs justify it. Shadow-read and reconcile before switching writes; retain a rollback path.

## Decisions needed before implementation

- Does one lending company need more than one portal user, and which roles are genuinely needed?
- Is a borrower always a person, or can the borrower be a registered business?
- What do `amount` and `interest_rate` mean for every existing and future loan, and can issued terms be amended?
- What is the approved correction/void workflow and who may perform it?
- What business details are required for account approval, and which personal identifiers are actually necessary?

## Platform references

- [Appwrite TablesDB transactions](https://appwrite.io/docs/products/databases/tablesdb/transactions)
- [Appwrite TablesDB pagination](https://appwrite.io/docs/products/databases/tablesdb/pagination)
- [Appwrite TablesDB aggregations](https://appwrite.io/docs/products/databases/tablesdb/aggregations)
- [Appwrite managed PostgreSQL](https://appwrite.io/docs/products/databases/postgresql)
