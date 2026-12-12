# Independent redesign review

Reviewed 2026-12-08 on branch `feature/lender-landing-page` (uncommitted work included).

## Verdict

**The redesign is not complete and not ready for production.** The interface is much better than before, but two problems record or show money wrongly. Both need the owner's decision before anyone changes them.

## How it was tested

- Production builds of the current code and of the pre-redesign code (`6d0186b`), run locally against an in-memory stand-in for Appwrite with synthetic data. Outside network calls were blocked; no real SMS was sent.
- Every route at 1440×900 and 390×844, light and dark: 84 captures per version. Automated accessibility scan (axe) on each page and on the main pop-ups.
- Table widths at 1024, 1280, 1440 and 1920 px.
- Scripted journeys as lender and collector, with QR scanning through a simulated camera.

The stand-in is not Appwrite. Its indexes, permissions, limits and network speed are not tested.

## Open problems

### Critical

| # | Problem | Evidence | Needed |
|---|---|---|---|
| C1 | Payments collected between 00:00 and 05:30 Sri Lanka time are saved with the previous day's date | A payment at 1:54 AM on 8 Dec: dashboard "Today's collection" 0.00, Daily collections empty. `collector-actions.ts` uses the UTC date | Approval. Decide: new payments only, or also correct old records |

### High

| # | Problem | Evidence | Needed |
|---|---|---|---|
| H1 | A cancelled loan accepts payments, and the collector is not told it is cancelled | Total paid went from 2,650 to 2,750; status stayed "cancelled" | Approval to refuse such payments |
| H2 | Deleting a loan also deletes its payment history | Stated in the app's own confirmation. Kept at the owner's request | Recorded as a risk for a financial product |

### Medium

| # | Problem |
|---|---|
| M1 | Money is written "රු." on lender screens and "LKR" on the collector screen and loan calculator |
| M2 | CSV amounts are formatted text ("රු. 366.67"), so a spreadsheet cannot add them. The date column holds a UTC timestamp |
| M3 | A wrong password clears the email field on lender sign-in |
| M4 | While the database is slow, the page shell waits for the account lookup (about 4 s with a 4 s delay). If that lookup fails, the whole page is replaced |
| M5 | Sign-in, registration and collector screens ignore dark mode |
| M6 | About 790 literal hex colour classes remain, with 40+ dark-mode override rules. Every new screen risks the dark-mode faults fixed below |
| M7 | Two separate loan detail pop-ups (dashboard and Loans) show different fields and actions |
| M8 | Is a "completed" loan with money still owed a write-off? The app does not say |
| M9 | `npm audit` reports 19 findings in development tools (0 in production packages at the last check, 2026-12-07) |

### Low

| # | Problem |
|---|---|
| L1 | Leaving the page during the 5-second delete countdown cancels the delete. The message now says to keep it open, but nothing confirms the cancellation |
| L2 | Updating a borrower asks for confirmation; updating a collector does not |
| L3 | Borrower names are shortened on some phone cards and in the dashboard table |
| L4 | Between 1024 and 1279 px, lists show large cards, so fewer records fit on screen |
| L5 | Small targets: landing page links (20 px high) |
| L7 | The 404 page keeps the generic tab title |

## Fixed in this review

| Severity | Fix |
|---|---|
| High | Loans table was cut off on laptops (Status and end date off-screen). It now fits at 1280, 1440 and 1920 px; Interest sits under Amount, QR moved to the last column |
| High | Payments table was cut off at 1280 px |
| High | Dark mode: Create loan form unreadable; "Use this calculation" and the near-black main buttons invisible. Main buttons are now one blue in both themes |
| Medium | Low-contrast text and light banners in dark mode; double box in dark-mode search fields |
| Medium | Collector names cut off in the table; long borrower names cut off on the profile |
| Medium | Every signed-in page had the same tab title |
| Medium | No "Skip to content" link |
| Medium | Escape with the loan actions menu open closed the whole loan window |
| Low | Loan status shown as plain lowercase text in pop-ups |
| Low | Collector screen did not say why a paid-off loan cannot be collected |
| Low | Unnamed account and export pop-ups; "loans are past the end date still have" wording |

No financial calculation, payment rule, deletion behaviour or permission was changed.

## SMS page, follow-up the same day

| Severity | Fixed |
|---|---|
| High | A template with `{{borrowerName}}` and similar words could be sent by hand, and the customer received the braces. Both send buttons are now disabled with an explanation. This is a screen check only; the server still accepts such text |
| Medium | "Send selected" sent immediately. It now asks first and shows the number of recipients and units |
| Medium | "Send all borrowers" did not say that inactive borrowers are included. The question now says so, with the cost per borrower |
| Low | Unclear why sending was disabled; template choice was below the send buttons on phones; small touch targets; dark-mode faults |

Checked on the local stand-in at both sizes and themes: cancel sends nothing, confirm sends once, no axe violations, no sideways scrolling.

Still open: whether inactive borrowers should be left out of "Send all" (messaging rule, needs approval).

## UX list, follow-up

Added: first-time setup checklist; empty states with a next step; failed "load more" keeps loaded rows and stops retrying; loan form reads the figures back and flags a shortfall at the end date (display only); collect button shows the amount; success message shows amount and balance; warning when the loan was already paid today (collectors now see today's total for the scanned loan); short saved messages.

Not built, needs approval: owner name at registration (new field), borrower documents (file storage and privacy), extra authorization for destructive actions, new dashboard money totals, column sorting and search on Loans and Payments (database indexes).

The scores below were not re-assessed after these changes.

## Scores

| Category | Score | Why not higher |
|---|---|---|
| Visual consistency | 7 | Two loan pop-ups; public and collector screens differ from the portal |
| Typography | 7 | Clear and even; many small uppercase labels |
| Spacing and layout | 7 | No overflow found; large cards on small laptops |
| Navigation | 8 | Grouped, titled, skip link. No global search |
| Information hierarchy | 7 | Totals and status read first; loan pop-up is a flat grid |
| Financial clarity | 4 | C1, H1, M1, M2 |
| Workflow efficiency | 7 | Core tasks are short; no manual way to collect if the camera fails |
| User trust | 5 | A wrong "Today's collection" would be noticed by a lender |
| Accessibility | 7 | No axe errors on tested screens. No screen reader or real-device test |
| Responsiveness | 8 | Good in emulation only |
| Interaction quality | 7 | Confirmations and focus work; L1, L2 |
| Loading and error handling | 7 | Sections fail on their own; M4 |
| Performance | 6 | Signed-in pages load 595–711 KB of JavaScript, slightly more than before (601–660 KB). Real networks not measured |
| Component reusability | 5 | Shared parts exist; M6, M7 |
| Security-sensitive UX | 6 | Deletes are confirmed and collectors are kept out of lender pages; H2. Isolation between lenders not tested |
| Overall product maturity | 5.5 | C1 and H1 block release |

## Before and after

Compared on dashboard, Loans, Payments, Collectors and SMS. Better: one top bar, no clock card, status badges, past-end-date marker, filters, compact phone rows, delete no longer on every row. The cut-off Loans table existed before the redesign too and is only fixed now.

## One design system or several libraries?

One. Only Radix primitives (dialog, popover, select) and Lucide icons are installed, styled with Tailwind and `--mp-*` tokens. Astryx, gluestack UI, Fluid Functionalism, Devsloka UI and Animate UI are not dependencies. Their sites were read again; nothing found justified adding a package. The weakness is inside the app (M6), not between libraries.

## Check results

| Check | Result |
|---|---|
| Type check | Pass |
| Lint | 0 errors, 4 warnings in `.github/` |
| Unit tests | 318 pass |
| Build | Pass |
| Public browser tests | 34 pass, 11 skipped |
| Signed-in browser tests in the repository | Not run: no E2E credentials |
| Accessibility scan, 84 page captures and main pop-ups | No violations |

Journeys that worked on the local stand-in: add borrower; create loan from the calculator (11,000, daily 366.67); collect by QR (remaining 10,633.33); overpayment blocked; balances agree across screens; delete payment with undo; update loan, borrower and collector; add collector; refuse deleting a borrower with loans; save settings; send SMS to the stand-in; CSV download; inactive collector refused.

## Not tested

Delete loan, delete collector, change password, registration, Google sign-in, isolation between two lenders, real phones, iOS Safari, screen readers, real Appwrite, real network speed.
