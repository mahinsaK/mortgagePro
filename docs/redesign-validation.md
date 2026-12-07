# Redesign validation

Updated 2026-12-07. Covers what has actually been checked and changed. The audit, roadmap and component-source files describe plans; treat an item as done only if it is listed here.

## Audit claims checked against the code

| Audit ID | Result | Status |
|---|---|---|
| AUD-01 stale lists after changes | Confirmed by reading the code | Fixed (`src/lib/use-server-page.ts`); not yet exercised in a signed-in browser |
| AUD-05 payment CSV and signed-out exports | Confirmed | Fixed, with tests. The SMS recipient search route named in the same item was not changed |
| AUD-07 borrower deletion erases loans and payments | Confirmed | Open, needs a product decision |
| AUD-08 green overdue text, identical status pills | Confirmed | Fixed for list and table statuses. Deriving "overdue" from the end date was not done |
| AUD-09 keyboard access | Confirmed for the dashboard and loans tables. Borrower rows already handle Enter and Space | Table rows fixed; custom dialogs open |
| AUD-14 tall SMS templates panel | Confirmed in the code | Panel height fixed; form reset and bulk-send confirmation open |
| All other items | Not yet checked | Open |

## Held for approval

These change financial rules, permissions or messaging behaviour: AUD-02 (lender records payments), AUD-03 (block payments on cancelled loans), AUD-04 (business-day timezone), AUD-06 (exclude inactive borrowers from SMS), AUD-07 (deletion guard), and the Next.js upgrade.

## Check results

| Check | Result |
|---|---|
| Type check | Pass |
| Lint | 0 errors, 4 warnings in `.github/` |
| Unit tests | 299 pass, 2 fail in `src/app/page.test.ts` (failing before these fixes) |
| Public browser tests | 34 pass, 11 skipped |
| Build, `next build --webpack` | Pass on retry; first run stopped on a Next.js security reminder |
| Build, `npm run build` (Turbopack) | Failed in the baseline while processing `theme.css`; cause not confirmed |
| Signed-in browser tests | Not run: no E2E credentials configured |

## Known limitations

- Signed-in screens have not been inspected visually.
- `npm audit --omit=dev` reports critical advisories for `next` 16.4.0 and high ones for `undici`.
- The two failing routing tests expect the home page behaviour from before collector sessions were redirected on every device.
