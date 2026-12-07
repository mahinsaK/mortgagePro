# MortgagePro — Prioritized Transformation Roadmap

## 1. Transformation Strategy

The transformation follows a strict **correctness-first, zero-regression incremental rollout**:

1. **Financial Safety, Data Integrity & Cache Accuracy (P0)** — Fix timezone boundary drift, cancelled-loan payment guard, payment CSV `collected_at` column, API `401` status enforcement, active-borrower SMS filtering, active-loan borrower deletion guard, and `useInfiniteQuery` cache synchronization after mutations.
2. **Unified Semantic Design System (P0)** — Load `Geist` and `Geist Mono` fonts, define intentional light and dark semantic CSS custom properties (`src/styles/theme.css`), remove `!important` hex overrides, and build shared accessible primitives (`Button`, `Badge`, `Card`, `Dialog`/`Sheet`, `DropdownMenu`, `PageHeader`, `MetricCard`, `EmptyState`, `ConfirmDialog`, `DataTable` toolbar/shell, `Toast` feedback).
3. **Application Shell & Global Navigation (P1)** — Upgrade sidebar hierarchy (logical grouping: *Overview*, *Lending*, *Operations*, *Workspace*), declutter topbar (contextual breadcrumb/title, `⌘K` command palette, `+` Quick Actions, synced notifications bell, consolidated account menu without permanent personal email exposure), and enhance mobile drawer focus/escape handling.
4. **Core Financial Workflows (P1)** —
   - **Dashboard**: Replace oversized ticking clock with operational date & quick actions; fix overdue green text bug; add accurate portfolio KPIs (Outstanding Balance, Today's Collection, Active Loans, Overdue Loans) with clickable drill-downs and accessible Radix Overdue/Loan dialogs.
   - **Borrowers**: Controlled `EditBorrowerDialog` with feedback & auto-close; `Edit borrower` on `/borrowers/[borrowerId]`; contextual row actions menu with active-loan deletion guard; CSV export; status/attention filter tabs.
   - **Loans**: Direct `Create loan` flow on `/loans` with borrower picker; live calculator clarity (Capital + Interest = Total Repayable); status & attention filter chips (`All`, `Active`, `Overdue`, `Ending soon`, `Completed`); derived overdue badge for past-due active loans; keyboard-accessible rows and Radix `LoanDetailsDialog`.
   - **Payments**: Segmented navigation linking `/payments` and `/payments/daily`; portal **Record Payment** workflow; collector reconciliation summary; clean Radix confirmation dialog replacing fragile 5-second `window.confirm` timer on payment deletion; CSV export on `/payments`.
5. **Remaining Modules & Field Experience (P2)** —
   - **Collectors**: Search & status filter on `/collectors`; password visibility toggle when provisioning/resetting collector passwords; manual Loan ID lookup, payment method selector, and error-context preservation on `/collector/scan`.
   - **SMS & Notifications**: Fix `aspect-square` tablet layout bug in `SmsTemplateManager`; clear sent message/recipients on success; accessible bulk-send confirmation dialog; cross-component read-state sync for Notifications bell + category filtering.
   - **Settings & Auth/Public**: Categorized settings layout (Business Profile, Regional Currency, Appearance, Security, Device Sessions) with save confirmation and unsaved-change guard; unified `BrandLogo` across Landing, Auth, Portal, and Collector surfaces; dark-mode support across collector & auth surfaces where appropriate.

---

## 2. Deferred High-Risk / Migration-Dependent Enhancements (Future Roadmap)

Per Section 11 and Section 16 restrictions (no unapproved financial math alterations or destructive database schema migrations), the following substantial backend expansions are documented with implementation specifications and acceptance criteria for a dedicated backend migration cycle:

### 2.1 Immutable Payment Void / Reversal Ledger
- **Problem**: Mistaken payments currently use transactional hard deletion (`deleteTenantLoanPayment`), which removes the historical document while rolling back `loans.total_paid`.
- **Required Schema Migration**:
  - Add `status` (`recorded` | `voided`), `voided_at` (datetime), `voided_by_lender_id` (string), `void_reason` (string 240), and `reversal_of_payment_id` (optional string) to `payments`.
- **Acceptance Criteria**:
  1. Voiding a payment marks `status = "voided"` and creates a counter-entry or excludes voided rows from `total_paid` inside one Appwrite transaction.
  2. Voided payments remain visible in audit exports and payment history with a `Voided` badge and reason.
  3. Hard deletion of `payments` documents is disabled at runtime.

### 2.2 Exact Minor-Unit Integer Money Storage
- **Problem**: Appwrite `loans` and `payments` store monetary amounts as IEEE-754 `float` attributes rounded to 2 decimal places in JavaScript.
- **Required Schema Migration**:
  - Add integer attributes (`amount_minor`, `daily_payment_minor`, `total_paid_minor`, `remaining_amount_minor` on `loans`; `amount_minor` on `payments`) + `currency_exponent` (2 for USD/LKR/EUR/GBP/INR/AUD/CAD).
  - Run dual-write backfill script and switch arithmetic to `BigInt` / safe integer cents.
- **Acceptance Criteria**:
  1. Zero floating-point representation drift across multi-thousand-payment ledgers.
  2. Backfill verification script confirms 100% parity between legacy floats and minor-unit integers before dropping legacy columns.

### 2.3 Principal vs Interest Breakdown Persistence & Multi-Frequency Schedules
- **Problem**: `loans.amount` stores only total repayable amount; principal capital, interest method (`flat` vs `annual`), and repayment frequency (`daily` vs `weekly` vs `monthly`) are not persisted separately.
- **Required Schema Migration**:
  - Add optional `principal_amount`, `interest_method`, and `repayment_frequency` (`daily` | `weekly` | `monthly`) attributes to `loans`.
- **Acceptance Criteria**:
  1. Existing loans without `principal_amount` continue rendering seamlessly without balance changes.
  2. Newly created loans display both Disbursed Principal and Total Repayable Obligation on loan detail statements and exports.

### 2.4 MFA & Active Database Rate-Limiting Rollout
- **Problem**: `AUTH_SECURITY_CONTROLS_ENABLED` defaults to `false`, and Appwrite MFA factors are not yet enforced for lender accounts.
- **Acceptance Criteria**:
  1. Enable `AUTH_SECURITY_CONTROLS_ENABLED=true` with `SECURITY_MONITORING_SECRET` in production and schedule `npm run security:cleanup` cron.
  2. Add TOTP MFA enrollment and challenge flow in `/settings` and `/auth/login`.
