# Redesign validation

Updated 2026-12-07. Covers what has actually been checked and changed. The audit, roadmap and component-source files describe plans; treat an item as done only if it is listed here.

## Audit claims checked against the code

| Audit ID | Result | Status |
|---|---|---|
| AUD-01 stale lists after changes | Confirmed by reading the code | Fixed (`src/lib/use-server-page.ts`); not yet exercised in a signed-in browser |
| AUD-05 payment CSV and signed-out exports | Confirmed | Fixed, with tests. The SMS recipient search route named in the same item was not changed |
| AUD-07 borrower deletion erases loans and payments | Confirmed | Borrower deletion is now refused when any loan exists, with tests; not yet exercised in a signed-in browser. Loan deletion still erases that loan's payments |
| AUD-08 green overdue text, identical status pills | Confirmed | Fixed for list and table statuses. Deriving "overdue" from the end date was not done |
| AUD-09 keyboard access | Confirmed for the dashboard and loans tables. Borrower rows already handle Enter and Space | Table rows fixed. The three hand-built dialogs now use `Modal`, and the closed phone menu is out of the tab order |
| AUD-14 tall SMS templates panel | Confirmed in the code | Panel height fixed; form reset open |
| AUD-11 top bar | Confirmed | Email and "Active lender" heading removed. Dashboard clock removed. Command search and quick actions are open |
| AUD-13 Daily collections not in navigation | Confirmed | Sidebar link added. Search and filters are open |
| All other items | Not yet checked | Open |

## Phone layout

Floating bottom navigation, round top bar buttons, no repeated section label above page titles, shorter loan cards and borrower rows with initials. Checked in Chromium at 320 and 390 px with sample data, light and dark. Not checked in iOS Safari by me.

Row actions on phone lists (edit for borrowers and collectors; delete for payments and daily collections) open with a left swipe or a ⋯ button, one row at a time. Gestures were tested in Chromium's phone emulation for the first three; daily collections uses the same component but was not run. Not tested on a real phone by me.

The dashboard clock was removed. On phones both loan popups show the main figures first, keep the QR code collapsed with Share only, and leave Print, QR download and payment CSV download to wider screens. Checked in Chromium at 320, 390 and 1280 px with sample data.

The browser confirmation pop-ups (delete borrower, collector, loan, payment, SMS template and sender ID, and bulk SMS send) were replaced with in-app dialogs. Checked on phone and desktop sizes with requests blocked: Cancel and Escape send nothing, confirm sends once.

On phones the payment history opens as a bottom sheet with both totals side by side, and delete sits behind the row swipe or ⋯ button. Checked at 320, 390 and 1280 px with sample data, including delete then Undo.

On phones the Create loan sheet keeps the calculator closed until asked for and pins the submit button; borrower profile loan cards show amount, status, remaining, daily payment and dates, with the rest in the loan popup. Checked at 320, 390 and 1280 px with sample data; no loan was submitted.

The top bar and dashboard follow a lender-supplied layout reference: page title, description and date in the top bar, icon total cards, and one loans panel holding search, CSV export and the table (no add button on the dashboard, at the owner's request). The sidebar was left as it was, at the owner's request, and the theme choice moved to Settings. The paid-share bar is display only (total paid over loan amount). The reference's Analytics page and status filter do not exist here and were not added. Checked at 320, 390, 1024, 1280 and 1440 px with sample data, not on signed-in pages.

Borrower and collector delete now sit inside their Edit sheets and ask for confirmation; borrower update asks too. Checked with requests blocked on desktop and phone sizes: Cancel and Escape send nothing, confirm sends once. The collectors page has Add collector as a fourth summary card, and the borrowers page uses the same card for Add borrower (`AddCardButton`).

## Held for approval

These change financial rules, permissions or messaging behaviour: AUD-02 (lender records payments), AUD-03 (block payments on cancelled loans), AUD-04 (business-day timezone), AUD-06 (exclude inactive borrowers from SMS), and the loan-deletion part of AUD-07.

## Check results

| Check | Result |
|---|---|
| Type check | Pass |
| Lint | 0 errors, 4 warnings in `.github/` |
| Unit tests | 312 pass |
| Public browser tests | 34 pass, 11 skipped |
| Build, `npm run build` (Turbopack) | Pass on Next.js 16.5.1. Failed once on 16.4.0 while processing `theme.css`; cause not confirmed |
| Signed-in browser tests | Not run: no E2E credentials configured |

## Known limitations

- Real signed-in screens have not been inspected. The shell and the three dialogs were checked in Chromium on a temporary page with sample data (320, 390, 768 and 1280 px, light and dark), which was then removed.
- After upgrading to `next` 16.5.1 and `undici` 6.29.2, `npm audit --omit=dev` reports 0 vulnerabilities. The full audit still reports 19 findings in development tools.
- The home page again sends collector sessions to the scanner only on phones and tablets.
- A successful collector sign-in now ends the lender session in that browser. A lender signing in afterwards on the same browser is not affected, and must sign out themselves. Not yet exercised in a real browser.
