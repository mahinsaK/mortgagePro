# MortgagePro product maturity assessment

Date: 8 December 2026. Method: reading the source code, schema and tests. No signed-in session, production data or real SMS was used. A finding marked **(inferred)** follows from the code but has not been reproduced.

## 1. Summary

MortgagePro handles the daily path well: add a borrower, issue a loan, collect by QR, see what came in. Payment recording is its strongest part (one transaction, repeat-safe, overpayment refused, tenant-checked).

It is weakest **after something goes wrong**. A wrong payment can only be erased, a loan edit can contradict its own balance, nothing records who changed what, and several money rules are not enforced. Fix these before adding features.

**Fix first (all need your approval, section 7):**

1. Payments collected between 00:00 and 05:30 Sri Lanka time are dated the previous day (P0-1).
2. A cancelled loan still accepts payments (P0-2).
3. Editing a loan can silently complete it, or race with a payment (P0-3).
4. Deleting a payment, loan or collector destroys history (P0-4, P0-5).

Earlier documents describe some things as done or planned "now" that are **not in the code**: lender-side payment entry, manual loan lookup for collectors, payment method choice, and a loan-status check on payments (`SECURITY.md` claimed it; the sentence is now corrected).

## 2. What exists

### Roles and permissions

| Role | Sign-in | Can | Cannot |
|---|---|---|---|
| Lender (one owner per workspace) | Appwrite email or Google; account approved by hand | Everything in the portal, including deleting payments, loans and collectors | Record a payment |
| Collector | Username and password, 90-day rolling session | Look up any loan of their lender by QR and record a cash payment | See history, correct a mistake, reach the portal |
| Visitor | None | Request lender access, reset a password | |

There is no staff, read-only or administrator role. Lender approval happens outside the app. Do not add roles until a real second person needs different rights.

### Routes

- Public: `/`, `/privacy`, `/terms`, `/auth/*`, `/collector/login`.
- Portal: `/dashboard/lender`, `/borrowers`, `/borrowers/[id]`, `/loans`, `/payments`, `/payments/daily`, `/collectors`, `/sms`, `/notifications`, `/settings`.
- Collector: `/collector/scan`.
- APIs: paged lists (borrowers, borrower loans, loans, payments, daily, collectors, dashboard loans), overdue preview, notifications, loan payments and QR, collector loan lookup, username check, SMS recipient search, two CSV exports. All writes are server actions.

### Data

`lenders`, `borrowers`, `collectors`, `loans`, `payments`, `auth_rate_limits`, `security_events`, `sms_accounts`, `sms_sender_requests`, `sms_templates`, `sms_monthly_usage`, `sms_send_logs`. Collections have no browser permissions; the server scopes by `lender_id`. Money is stored as floating-point numbers. Payments have no status, note, or "who changed it" field.

## 3. Lifecycle coverage

Yes = works. Part = incomplete. No = missing. n/a = should not exist for this record.

| Operation | Borrower | Loan | Payment | Collector | SMS |
|---|---|---|---|---|---|
| Create | Yes | Part (borrower profile only, repeat-unsafe) | Part (collector only) | Yes | Yes |
| View | Yes | Yes | Yes | Yes | Yes |
| Search | Yes | Part (dashboard only) | No | No | Part |
| Filter | Part | Part (attention views) | Part (day, collector) | No | No |
| Update | Yes | Part (unsafe, P0-3) | n/a (correct by reversal) | Yes | Templates |
| Validate | Part (no duplicate check) | Part (P0-3) | Part (P0-1, P0-2) | Yes | Yes |
| Assign | n/a | No (any collector) | Auto | No | n/a |
| Track | Part | Part (balance, no arrears) | Yes | No (no per-person totals) | Yes |
| Complete | n/a | Yes (automatic) | n/a | n/a | Part (stuck batches) |
| Archive | Inactive status | Part (cancelled, not enforced) | n/a | Inactive status | n/a |
| Recover | No | No | No (5-second undo only) | No | No |
| Audit | No | No | No | No | Send log |
| Report | CSV by created date | No export | CSV, day view | No | Monthly usage |

Delete: acceptable for an unused borrower or an SMS template. It should not exist for payments, loans with payments, or collectors with payments.

## 4. Edge cases

| Case | Today | Verdict |
|---|---|---|
| Double tap on Collect | One request ID plus disabled button | Handled |
| Same loan scanned twice | Two request IDs, two payments, no "already paid today" notice | Gap (P1-3) |
| Network lost during collect | Collector error screen now says to check the balance first (added). A new scan gets a new request ID, so a repeat can double-record **(inferred)** | Gap (P1-4) |
| Partial payment | Accepted; balance reduces | Handled. Arrears against the daily schedule are not shown (P2-2) |
| Overpayment | Refused inside the transaction | Handled |
| Payment on cancelled loan | Accepted | Defect (P0-2) |
| Overdue loan | Counted and filterable; rows now say "Past end date" | Handled for display. Stored status stays "active" |
| Two payments at once | Transaction retries up to 3 times | Handled |
| Loan edit during a payment | Edit is not transactional | Defect (P0-3) **(inferred)** |
| Two people editing a borrower | Last save wins silently | Acceptable with one owner |
| Wrong amount collected | Lender deletes the payment; no trace | Defect (P0-4) |
| Wrong loan terms | Edit overwrites; old terms lost | Defect (P0-6) |
| Duplicate borrower | Allowed | Gap (P2-1) |
| Create loan retried after a dropped connection | Can create two loans **(inferred)** | Gap (P0-7) |
| Session expired | Redirect to sign-in; typed form data lost | Acceptable |
| Collector deactivated or password changed | Sessions rejected at once | Handled |
| Access to another lender's record | Refused; covered by tests | Handled |
| Currency changed after loans exist | Relabels amounts without converting; form now says so | Gap: collectors keep the old label until they sign in again |
| More than 5,000 rows in an export | Was silently cut; now marked incomplete | Handled for exports. Some totals and filters share the 5,000 ceiling |
| Invalid loan edit values | Generic error instead of a field message | Gap (P1-6) |
| SMS sent but usage not finalised | Marked `review_required`; no screen to resolve it | Gap (P2-5) |

## 5. Done in this pass

Low risk, using what already existed. No calculation, payment rule, permission, deletion rule or schema changed.

| Change | Benefit |
|---|---|
| Fixed the Loans page progress bar, which stayed empty for LKR | Correct display |
| "Past end date" on dashboard, loan and borrower-profile rows | Overdue loans no longer look healthy |
| Filters on Loans: All, Overdue, Ending today, Ending in 7 days | Reaches views that only notifications opened |
| Export CSV on Payments and Borrowers | No detour through the dashboard |
| Export marks results cut at 5,000; downloads are not cached | Honest totals, less exposure on shared devices |
| Borrower profile: tap to call, edit borrower | Fewer steps (same edit popup, same delete guard) |
| Loan update asks first; popup closes after update or delete | Fewer accidental edits; no stale details |
| Collector payment sheet names the borrower up front | Wrong-borrower mistakes are visible |
| Collector error screen | A failed collect no longer shows a bare error page |
| Daily collections opens on the Sri Lanka date | Matches the dashboard before 05:30 |
| Currency setting says amounts are not converted | Prevents a costly assumption |

## 6. Improvements to review

Complexity: S (under a day), M (a few days), L (a week or more, or a migration). These are estimates.

### P0: financial correctness and security

#### P0-1 Payment date uses the wrong day
1. **Problem:** between 00:00 and 05:30 local time a payment is dated yesterday, so it is missing from today's collection.
2. **Role:** collector records; lender reports.
3. **Today:** `collectScannedPaymentAction` sends `new Date().toISOString().slice(0, 10)` (the UTC day).
4. **Proposed:** use the Colombo day (`colomboToday()` in `src/shared/loan-dates.ts`).
5. **Benefit:** day totals match cash in hand.
6. **Backend/DB:** one line. Decide whether to correct old records (compare `date` with `created_at`).
7. **Risks:** a retry spanning the change could be refused as "already used"; rewriting history alters past reports.
8. **Complexity:** S (backfill M). 9. **Priority:** P0.
10. **Accept:** a payment at 02:00 on day D is dated D and appears on D in dashboard, daily view and export.

#### P0-2 Cancelled loans accept payments
1. **Problem:** money can be recorded on a cancelled loan; paying it off turns it "completed".
2. **Role:** collector, lender.
3. **Today:** `recordTenantLoanPayment` reads the status but never refuses it.
4. **Proposed:** refuse inside the transaction; show the status on lookup.
5. **Benefit:** cancellation means something.
6. **Backend/DB:** check in the service and lookup route. No schema change.
7. **Risks:** a lender may use "cancelled" loosely and still collect. Confirm the policy.
8. **Complexity:** S. 9. **Priority:** P0.
10. **Accept:** a payment on a cancelled loan is refused with a clear message and no write.

#### P0-3 Loan edits can corrupt state
1. **Problem:** amount can be set below the amount already paid (loan silently completes); "completed" can be chosen while money is owed; an edit can overwrite the balance during a payment.
2. **Role:** lender.
3. **Today:** `updateLoanAction` reads, calculates and writes without a transaction.
4. **Proposed:** run in a transaction; refuse an amount below total paid; derive "completed" from the balance only.
5. **Benefit:** balance and status always agree.
6. **Backend/DB:** server change. First list existing loans where they disagree.
7. **Risks:** writing off a balance needs a separate, explicit action if that is how "completed" is used today.
8. **Complexity:** M. 9. **Priority:** P0.
10. **Accept:** invalid edits are refused with a message; a test with a concurrent payment keeps `amount = total_paid + remaining_amount`.

#### P0-4 Payments are erased, not reversed
1. **Problem:** no record that a payment existed, who removed it or why.
2. **Role:** lender; borrower in a dispute.
3. **Today:** `deleteTenantLoanPayment` deletes the document and adjusts the loan.
4. **Proposed:** "Void payment" with a required reason; voided rows stay visible and are excluded from totals.
5. **Benefit:** disputes and cash shortfalls can be traced.
6. **Backend/DB:** add `status`, `voided_at`, `void_reason`; every sum, list and export must handle voided rows.
7. **Risks:** a missed query would overstate collections. Existing deleted payments cannot be recovered.
8. **Complexity:** L. 9. **Priority:** P0.
10. **Accept:** voiding restores the balance, keeps the record, shows reason and time; hard delete is gone.

#### P0-5 Deleting loans and collectors destroys history
1. **Problem:** deleting a loan erases its payments one by one outside a transaction (a failure leaves it half done, and only 5,000 are fetched). Deleting a collector turns their payments into "Unknown collector"; reusing the username would attribute them to the new person.
2. **Role:** lender.
3. **Today:** `deleteLoanAction`, `deleteCollectorAction`. Borrowers are already protected.
4. **Proposed:** block deleting a collector who has payments (offer Inactive). For loans, you earlier chose to keep deletion; consider limiting it to loans with no payments.
5. **Benefit:** the ledger stays complete.
6. **Backend/DB:** a payment lookup before delete.
7. **Risks:** changes deletion behaviour; your decision.
8. **Complexity:** S. 9. **Priority:** P0.
10. **Accept:** a collector with payments cannot be deleted and the message says what to do.

#### P0-6 No audit trail for money records
1. **Problem:** changes to loan terms and status leave no history.
2. **Role:** lender.
3. **Today:** only sign-in security events, off by default.
4. **Proposed:** append-only `audit_events` for loan create, edit, delete, payment void, collector status and password changes.
5. **Benefit:** "who changed this and when" has an answer.
6. **Backend/DB:** new collection written in the same transaction as the change.
7. **Risks:** holds personal data; set retention and keep it server-only.
8. **Complexity:** M. 9. **Priority:** P0.
10. **Accept:** every listed change shows old value, new value, actor and time.

#### P0-7 Creating a loan is not repeat-safe
1. **Problem:** a retry can create a second identical loan.
2. **Role:** lender.
3. **Today:** a new random ID on each submit.
4. **Proposed:** a request ID per opened form, as payments do.
5. **Benefit:** no phantom debt.
6. **Backend/DB:** derive the loan ID from the request ID.
7. **Risks:** low. Two genuine identical loans must still be possible.
8. **Complexity:** S. 9. **Priority:** P0.
10. **Accept:** submitting the same request twice yields one loan.

#### P0-8 Account protection gaps
1. **Problem:** changing the password needs no current password; the reset link's origin comes from the request `Host` header; registration shows raw Appwrite errors, which can reveal that an email is registered; rate limiting is off by default; no MFA.
2. **Role:** lender.
3. **Today:** `lender-settings-actions.ts`, `auth-actions.ts`.
4. **Proposed:** require the current password; use `APP_BASE_URL`; show a generic registration error; enable rate limiting in production; add MFA later.
5. **Benefit:** an open or stolen session cannot easily take the account.
6. **Backend/DB:** server changes; environment settings.
7. **Risks:** a wrong `APP_BASE_URL` breaks reset links. Google-only accounts have no current password.
8. **Complexity:** M. 9. **Priority:** P0.
10. **Accept:** each item has a test; production configuration is verified by you.

### P1: essential workflows

| ID and problem | Role / today | Proposed and benefit | Backend, risks | Size | Accept when |
|---|---|---|---|---|---|
| **P1-1** Lender cannot record an office or bank payment | Lender / `recordLoanPayment` exists but nothing calls it | "Record payment" on a loan with method and date. Balances stay true without a collector | `collector_id` is required: allow a "lender" source. Backdating and double entry are risks | M | Same transaction and overpayment rules; source shown in history |
| **P1-2** Collector has no way in without a working QR | Collector / camera only | Search by borrower or loan code. Collection continues with a damaged card | New lender-scoped lookup; rate-limit it; returns minimum data | M | Another lender's loan is never returned |
| **P1-3** No "already paid today" notice | Collector / not shown | Show today's payments on lookup; confirm a second one. Fewer double charges | Read only. Must not block a real second payment | S | Second payment needs an explicit confirm |
| **P1-4** Unknown result after a lost connection | Collector / new ID on rescan | Keep the request ID per loan until confirmed; show a receipt (amount, borrower, balance). Safe retry | Device storage; expire it | M | Offline-then-retry records exactly once. No offline success message |
| **P1-5** No cash handover view | Lender, collector / export and add up | Day total and per-collector totals; collector sees own day. Faster reconciliation | New totals: check against the ledger; 5,000 ceiling | M | Totals equal the export for that day |
| **P1-6** Loan form errors are generic | Lender / thrown errors | Field messages, keep input, as borrower creation does | Server action returns state | S | Invalid dates or amounts keep the form and name the field |
| **P1-7** Cannot create a loan from Loans | Lender / via borrower | "Create loan" with borrower picker | Reuses action; warn for inactive borrower | S | Created loan appears in the list |
| **P1-8** Always "cash" | Collector / hard-coded | Method choice, default cash. Correct reconciliation | Enum already exists | S | Method appears in history and export |
| **P1-9** Bulk SMS includes inactive borrowers | Lender / no status filter | Default to active; show the recipient count before sending. Fewer wasted units | Changes who receives; your decision | S | Confirm shows the exact count and units |

### P2: productivity

| ID and problem | Role / today | Proposed and benefit | Backend, risks | Size | Accept when |
|---|---|---|---|---|---|
| **P2-1** Duplicate borrowers | Lender / allowed | Warn on matching phone, allow override | Lookup; family members share phones | S | Warning names the match |
| **P2-2** No expected-versus-paid view | Lender / daily payment and balance only | "Behind by" per loan | Needs a rule for holidays and start day: a lending policy decision | M | Matches worked examples you approve |
| **P2-3** Cannot search or filter Loans, Payments, Collectors | Lender | Name search and status filter | New queries and indexes | M | Filters combine and survive paging |
| **P2-4** No borrower statement or loan export | Lender / per-loan payment CSV | Printable statement; loan export with plain numeric amounts | Personal data in files | M | Statement reconciles to the balance |
| **P2-5** Stuck SMS batches | Lender / invisible | Show "needs review" with guidance | Never auto-resend | S | Stuck batch is visible with its reserved units |
| **P2-6** Principal is not stored | Lender / total repayable only | Store principal and interest method for new loans | Schema; old loans stay blank | M | Interest earned can be reported for new loans |
| **P2-7** Money stored as floating point | All | Integer minor units | Migration with parity check | L | Zero difference across all records before switching |

### P3: optional

First-run checklist, collector areas used to suggest a visit list, SMS reminder schedules. Build only if a real user asks. Not recommended now: analytics dashboards, extra roles, command palette, location tracking.

## 7. Implementation plan for review

Nothing here is built. Test every migration on a copy of the data, with a backup you have restored once.

| Stage | Items | Schema change | Your decision needed |
|---|---|---|---|
| 1. Correct the rules | P0-1, P0-2, P0-7, P0-3 | None | Correct old payment dates? Is any collection on cancelled loans valid? How are write-offs done? |
| 2. Protect history | P0-5, then P0-6 and P0-4 | `audit_events`; payment void fields | Block collector delete? Keep loan delete? How long to keep audit data? |
| 3. Account security | P0-8 | None | Production `APP_BASE_URL` and rate-limit settings |
| 4. Field collection | P1-3, P1-4, P1-8, P1-2 | None | May collectors search by name? |
| 5. Office work | P1-1, P1-5, P1-6, P1-7, P1-9 | Payment source | Who may backdate, and how far? |
| 6. Later | P2 | P2-6, P2-7 | Arrears rule |

Before stage 1, run a read-only check for: loans where `amount ≠ total_paid + remaining_amount`; "completed" loans with a balance; payments whose `date` differs from the Colombo day of `created_at`; payments whose loan or collector no longer exists. This shows whether the P0 gaps have already affected data.

## 8. Not covered

- Behaviour on the real database, signed-in screens, and real phones and cameras.
- Line-by-line review of Google sign-in, session encoding, security-event reporting, Appwrite setup and permission scripts, and marketing pages.
- Backups, hosting, monitoring, and legal or regulatory requirements for lending where you operate. Get qualified advice on the last.
- No market research was run; "standard pattern" judgments come from general knowledge of lending and ledger software.
