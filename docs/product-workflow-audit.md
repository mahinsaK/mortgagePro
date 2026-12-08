# MortgagePro — Product Workflow, Role & Information Architecture Audit

## 1. Real Lending Model Discovery

Despite the name **MortgagePro**, repository and schema analysis (`scripts/appwrite-schema-definition.mjs`, `src/features/loans/lib/loan-calculator.ts`, `src/features/payments/server/payment-recording-service.ts`) confirms that MortgagePro is an **operational micro-lending, business-advance, and daily field-collection management SaaS**—not a conventional 30-year property mortgage origination platform.

### Core Domain Mechanics
- **Tenant Boundary**: Each approved **Lender** owns an isolated workspace (`lender_id`) with one configured operating currency (`USD`, `LKR`, `EUR`, `GBP`, `INR`, `AUD`, `CAD`).
- **Borrowers**: Individuals or small merchants (`name`, `business_name`, `contact`, `address`, `status`). One borrower can hold multiple active or historical loans.
- **Loans**: Short-to-medium-term repayment plans (typically 7–90 days, up to 3,650 days) defined by `amount` (total repayable obligation), `interest_rate` (estimated via flat-term or annual simple interest calculator), `daily_payment` (target daily installment), `start_date`, `end_date`, `total_paid`, `remaining_amount`, `status` (`active`, `overdue`, `completed`, `cancelled`), and a deterministic `qr_code` identifier.
- **Field Collectors**: Dedicated staff provisioned by the lender with permanent lowercase usernames (`collectors.$id`) and salted `scrypt` passwords. Collectors authenticate at `/collector/login` and collect payments in the field via QR scan (or loan lookup) at `/collector/scan`.
- **Payments**: Atomic Appwrite transactions (`payments` + `loans` balance update) protected by deterministic `requestId` idempotency, strict overpayment rejection, and automatic `completed` transition when `remaining_amount === 0`.
- **Communications & Advice**: Text.lk SMS gateway integration with sender-ID approval, GSM-7/Unicode unit calculation, monthly quota enforcement, automatic payment-receipt SMS, and zero-write local operational advice (`/notifications`).

---

## 2. User Roles, Responsibilities & Device Profiles

> **Verified Role Scope**: `src/server/auth/roles.ts` contained an unused `"borrower"` enum, and `tests/e2e/pilot-authenticated.spec.ts` explicitly verifies that `/dashboard/borrower`, `/dashboard/collector`, and `/analytics` return `404`. MortgagePro currently supports **two authenticated roles** plus **anonymous prospective lenders**.

### Role A — Lender / Workspace Owner (Authenticated via Appwrite Session)
- **Primary Devices**: Desktop & laptop in office (`1024px–1920px`), tablet/mobile on the move (`360px–768px`).
- **Primary Tasks**:
  1. Monitor daily collections, portfolio outstanding balance, active loans, and overdue obligations.
  2. Register and maintain borrower profiles and contact numbers.
  3. Calculate repayment plans, issue loans, and distribute QR payment cards (print/download/share via WhatsApp).
  4. Record office/transfer payments and reconcile daily field collections by collector.
  5. Provision/deactivate field collectors and rotate collector credentials.
  6. Send targeted payment reminders and configure automated SMS receipts.
  7. Export borrower and payment ledgers to CSV for statutory accounting.
- **Decision-Making Needs**:
  - *Who owes money past their end date right now?*
  - *How much cash/transfer was collected today vs expected daily installments, and by which collector?*
  - *Which borrowers are missing valid phone numbers for SMS reminders?*
- **Common Mistakes & Risks**:
  - Confusing principal capital with total repayable amount during loan creation.
  - Accidentally deleting a borrower or payment via permanently exposed red trash icons.
  - Messaging inactive borrowers or exhausting monthly SMS quota on Unicode characters.
  - Making edits that appear ignored due to stale client-side `useInfiniteQuery` caches.

### Role B — Field Collector (Authenticated via Signed HMAC Cookie)
- **Primary Devices**: Mobile smartphones in outdoor/field lighting (`360px–430px`), one-handed thumb usage, intermittent mobile data, on-screen numeric keypad open.
- **Primary Tasks**:
  1. Sign in once and maintain a 90-day rolling session.
  2. Scan borrower QR code (or look up loan ID when QR is damaged/unavailable).
  3. Verify borrower name, scheduled daily installment, and remaining balance.
  4. Record scheduled daily amount (1 tap) or custom partial/catch-up amount + payment method.
  5. Confirm server-verified payment success before leaving the borrower.
- **Common Mistakes & Risks**:
  - Double-tapping submit on slow cellular networks (mitigated by `payment_request_id` idempotency + pending button lock).
  - Entering an overpayment exceeding `remaining_amount`.
  - Losing the scanned loan modal when a validation error triggers a page redirect.

---

## 3. Lifecycle Journey Mapping & Friction Elimination

| Lifecycle Stage | Current Journey & Friction | Redesigned Target Flow |
|---|---|---|
| **1. Registration & Onboarding** | Prospective lender requests access (`/auth/register`), defaults silently to `USD`, awaits admin activation. First login drops into empty dashboard with 0-value cards and no onboarding checklist. | Registration clearly explains approval; first-time empty workspace displays a guided **Workspace Setup Checklist** (1. Verify currency in Settings → 2. Add first collector → 3. Add first borrower → 4. Issue first loan). |
| **2. Borrower Creation & Maintenance** | Created via modal on `/borrowers` → redirects to `/borrowers/[id]`. However, `/borrowers/[id]` has **no Edit button**, and row-level trash button risks cascade-deleting loans. | Fast modal creation from `/borrowers` or topbar Quick Actions (`+`); full **Edit Borrower** action directly on `/borrowers/[id]`; destructive delete tucked into contextual row menu with active-loan protection guard. |
| **3. Loan Creation** | Only accessible by navigating `/borrowers` → clicking a borrower → clicking `Create loan`. Visiting `/loans` offers **no way to create a loan**. | Guided **Create Loan** available both on `/borrowers/[id]` (pre-selected borrower) AND directly on `/loans` / Quick Actions (with searchable borrower selector), featuring live repayment summary before confirmation. |
| **4. Payment Collection (Field & Office)** | Field collectors can only scan QR (no manual code input, hardcoded `cash` method, error loses loan). Lenders **cannot record payments in the portal at all**. | **Field**: Camera QR scan + manual Loan ID lookup + payment method selector + error-preserving state. **Portal**: Direct **Record Payment** workflow from `/payments` and `LoanDetailsDialog` using active collector/channel attribution and transactional idempotency. |
| **5. Daily Reconciliation** | `/payments/daily` is hidden—reachable only by clicking "Today's collection" on Dashboard. Timezone bug shifts early-morning records. | Unified **Payments** module with clear segmented tabs (`All Payments` / `Daily Collections`), collector breakdown summary, method badges, consistent Colombo/workspace day boundaries, and fixed CSV timestamps. |
| **6. Overdue Management** | Overdue count on Dashboard has green helper text; overdue loans in tables still show blue `"active"` badges. | Semantic amber/crimson overdue indicators, derived `"Overdue"` status badge whenever `end_date < today && remaining > 0`, quick filter chips (`All`, `Active`, `Overdue`, `Ending soon`, `Completed`) on `/loans`, and direct link to borrower contact/SMS. |
| **7. Account & Settings** | Topbar permanently exposes personal email and duplicates settings popover + sidebar link. Saving profile gives no feedback. | Consolidated topbar account menu (Company, Theme switcher, Settings, Sign out); categorized `/settings` sections (Business Profile & Regional Currency, Appearance, Security, Device Sessions) with explicit save confirmation and unsaved-change awareness. |

---

## 4. Candidate Workflow Evaluation (7-Question Gate)

Every candidate SaaS workflow from Phase 6 was evaluated against:
*(1) Genuine problem? (2) Exists? (3) Backend support? (4) Security/financial risk? (5) DB migration needed? (6) Matches business model? (7) Necessary now?*

| Candidate Workflow | Exists? | DB Migration? | Decision | Justification |
|---|---|---|---|---|
| **Global Search & Command Palette (`⌘K`)** | No | No | **Implement Now** | Instant keyboard/touch navigation across modules, quick actions (`Add borrower`, `Create loan`, `Record payment`, `Daily collections`), and live borrower/loan search using existing `/api/borrowers` & `/api/dashboard/loans`. |
| **Contextual Quick Actions (`+` Menu in Topbar)** | No | No | **Implement Now** | Eliminates 2–3 navigation hops for high-frequency tasks (`Add borrower`, `Create loan`, `Record payment`, `Send SMS`). |
| **Portal Payment Recording (Lender Office Entry)** | No | No | **Implement Now** | Solves major operational gap (AUD-02) using existing transactional `recordTenantLoanPayment` + active collector attribution. |
| **Create Loan Directly from `/loans` (Borrower Picker)** | No | No | **Implement Now** | Eliminates dead-end on `/loans` using existing `/api/borrowers` search + `createLoanForBorrowerFormAction`. |
| **Segmented Payments Navigation (`All` vs `Daily Reconciliation`)** | Hidden | No | **Implement Now** | Surfaces existing `/payments/daily` route and collector reconciliation summary cleanly. |
| **Table Filter Chips, Client Sorting & CSV Exports** | Partial | No | **Implement Now** | Status tabs on `/loans`, `/borrowers`, `/collectors`, method filter on `/payments`, and accessible CSV export triggers using existing `/api/exports/*`. |
| **Active-Loan Deletion Guard on Borrowers** | No | No | **Implement Now** | Prevents accidental destruction of active financial ledgers without schema changes; directs user to set status `Inactive` instead. |
| **First-Time Empty-State Onboarding Guidance** | No | No | **Implement Now** | Guides new lenders on empty dashboards/tables without fake placeholder numbers. |
| **Manual Loan ID Lookup & Method Selector on `/collector/scan`** | No | No | **Implement Now** | Essential field resilience when camera or paper QR fails; uses existing `/api/collector/loan` & `payments.method` enum. |
| **Unsaved-Change Protection in Settings** | No | No | **Implement Now** | Dirty-form tracking + `beforeunload` warning prevents accidental loss of profile edits. |
| **Immutable Payment Reversal / Void Audit Ledger** | Hard delete | **Yes** (`voided_at`, `void_reason`, ledger table) | **Document for Phase Next** | Replacing hard delete in `payment-recording-service.ts` alters schema and existing unit/E2E contracts; documented with full spec in `docs/redesign-roadmap.md`. |
| **Minor-Unit Integer Money Migration** | Float | **Yes** (all money columns) | **Document for Phase Next** | High-risk destructive database migration across `loans` and `payments`; deferred per `SECURITY.md` & Section 16 restrictions. |
| **Multi-Frequency Amortization Schedules (Weekly/Monthly)** | Daily only | **Yes** (`frequency`, `installments` collection) | **Document for Phase Next** | Requires schema changes and lending policy sign-off; daily installment preview schedule can be shown read-only from existing fields without altering stored math. |

---

## 5. Redesigned Information Architecture

```mermaid
flowchart TD
  Public["Public & Entry (/ , /privacy , /terms)"] --> LenderAuth["Lender Auth (/auth/login , /auth/register , /auth/password-reset)"]
  Public --> CollectorAuth["Collector Auth (/collector/login)"]

  CollectorAuth --> CollectorScan["Collector Field Workspace (/collector/scan)\nQR Camera + Manual Loan ID + Method + Payment Sheet"]

  LenderAuth --> Shell["Authenticated Lender Shell\nCollapsible Sidebar + Contextual Topbar + Cmd+K Palette + Mobile Bottom Nav"]

  Shell --> Overview["Overview\n/dashboard/lender — KPIs, Collection Health, Attention Queue, Searchable Loans"]
  Shell --> Lending["Lending Operations"]
  Lending --> Borrowers["/borrowers — Directory, Search, Status/Missing-Phone Filters, Add/Edit"]
  Borrowers --> BorrowerDetail["/borrowers/[borrowerId] — Profile, Edit, Summary Metrics, Borrower Loans"]
  Lending --> Loans["/loans — Portfolio Table, Status/Attention Filters, Create Loan, Loan Details & QR"]
  Lending --> Payments["/payments — All Payments Ledger & Record Payment"]
  Payments --> DailyPayments["/payments/daily — Daily Collections & Collector Reconciliation"]

  Shell --> FieldAndComms["Field & Communications"]
  FieldAndComms --> Collectors["/collectors — Field Team, Credentials, Status Filters, Add/Edit"]
  FieldAndComms --> SMS["/sms — Composer, Active Borrower Search, Templates, Sender ID & Quota"]
  FieldAndComms --> Notifications["/notifications — Local Operational Advice & Action Centre"]

  Shell --> Admin["Workspace Administration"]
  Admin --> Settings["/settings — Business Profile, Regional Currency, Appearance, Security & Sessions"]
```
