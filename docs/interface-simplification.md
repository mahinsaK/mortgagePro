# Interface simplification record

Date: 8 December 2026. Branch: `feature/lender-landing-page`.

Each item was kept if it helps someone understand information, finish a task,
avoid a mistake or move around the app. Money rules, payment rules, permissions,
deletion behaviour, confirmation dialogs and audit information were not changed.

## Removed

| Element | Where | Reason |
|---|---|---|
| Small label above the page heading | Borrowers, Loans, Payments, Daily collections, Collectors, Settings, SMS, Notifications, borrower profile, loading placeholders | The top bar already names the section. |
| "Borrowers / Loans / Payments / Collectors list" card headings | List pages | Repeated the page heading. Still read by screen readers. |
| "· N loaded" count | Borrowers | Internal paging detail. The total number of borrowers stays. |
| Orange filter banner with "Clear filter" | Loans | The filter chips show the active view and "All loans" clears it. One line still explains what is listed. |
| Contact number and address | Account menu | Already on Settings, one click away from the same menu. |
| Tooltip on the Account button | Top bar | Replaced by the browser's own title text. |
| Second heading and "Keep the business details…" sentence | Settings cards | One heading per card says the same thing. |
| Two field hints (company name, business address) | Settings | Restated the field label. |
| "Selected SMS" and "SMS settings" labels, "12-month usage" heading | SMS | Repeated the heading or the control next to them. |
| Second "units remaining" line | SMS usage | Same number as the "Remaining units" figure. |
| Second "Template placeholders" help | SMS automatic payment settings | Kept beside the templates, where messages are written. |
| Template count sentence | SMS automatic payment settings | The template list shows the count. |
| Download QR icon on each row | Loans | Two icons per row. Download is now inside the QR preview. Costs one extra click. |
| "Borrower" field | Both loan details windows | The window title is the borrower's name. |
| "Needs attention" and "Loan payments" labels | Overdue window, payment history | Repeated the title. |
| "View loan details" toggle and repeated borrower name | Collector payment sheet | Remaining balance and daily payment are now always shown. |
| "Area" in the detail box | Collector phone cards | Already under the collector's name. |
| Visible subtitle | Add/edit borrower, add/edit collector, record payment windows | Restated the title. Still read by screen readers. |
| Two explanatory lines | Create loan | Restated the form. The estimate warning stays. |
| "0 unread" badge | Notifications | Shown only when something is unread. |
| "Select date range" second heading | CSV export | One heading is enough. |

## Consolidated or reduced

| Change | Reason |
|---|---|
| SMS units left are shown without pressing "Check usage" | Useful figure was hidden. The detailed report stays behind the button. |
| End-of-list message is one small line | It took a large band on every list. It still says the list is complete. |
| One "today in Colombo" function | The dashboard page and service each had a copy. |
| CSV export component | Removed an unused second export method. Server exports are unchanged. |

## Code and packages removed

- `src/components/ui/qr-code-image.tsx` and `loan-qr-download-button.tsx`: not used.
- `@animate-ui/react`, `motion`: installed but never imported.
- `@radix-ui/react-tooltip`: only used by the removed tooltip.

No other package versions changed.

## Reviewed and kept

| Element | Reason |
|---|---|
| Sidebar, mobile bottom navigation, top bar | Chosen design; they provide navigation. |
| All delete, update and "send to all" confirmations | Prevent mistakes. |
| Swipe hints | Without them the hidden edit and delete actions are hard to find. |
| "View loan details" on loan phone cards | Visible cue that the card opens. |
| "Back" and "Back to dashboard" | Fast return to where the user came from. |
| "View day" button | Loading a day stays a deliberate action. |
| "Log out" and "Log out all devices" | Different security actions. |
| Missing-phone filter banner on Borrowers | The only sign that the list is filtered. |
| Account email and status on Settings | Account information. |
| Sign-in, registration and landing pages | Redesigned recently; not changed. |

## Possible later work (not done)

- The dashboard and Loans page each have their own loan details window. Merging
  them needs one shared data shape and testing of edit and delete.
- Unused server files: `payment-validation-service.ts`, `server/auth/roles.ts`,
  `server/utils/result.ts`, and several `domain/controller.ts` files used only by
  tests. They are not interface elements, and the first holds a collection rule
  that should be decided on before it is deleted.
