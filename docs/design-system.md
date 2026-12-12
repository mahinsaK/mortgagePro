# Design system

Only what exists in the code today. Planned work is in `redesign-roadmap.md`.

- **Tokens:** `--mp-*` custom properties in `src/styles/theme.css`, with light and dark values.
- **Primary buttons:** `--mp-action` and `--mp-action-hover`, the same in light and dark.
- **Wide tables:** show cards below the `xl` breakpoint (1280 px), where the sidebar leaves too little room.
- **Empty lists:** `EmptyState` says why the list is empty and what to do next; word a no-match search differently from a first-time list.
- **Failed list requests:** `ListLoadError` under the rows already loaded, and pass `paused` to `InfiniteScrollStatus`.
- **Saved messages:** `showToast` after the server succeeds, never before.
- **Status:** use `StatusBadge` (`src/components/ui/status-badge.tsx`). Tones are info, success, warning and neutral; the status word is always shown.
- **Public pages:** the landing and sign-in pages use light type weights, pill buttons and navy product bands. Reference: `.agents/skills/fintech-design-references`.
- **Dark mode:** older portal screens still rely on class overrides in `theme.css`. New styles should use tokens instead.
- **Dialogs:** use `Modal` (`src/components/ui/modal.tsx`) for dialogs opened from code, and put a `Dialog.Title` inside. It traps focus, closes on Escape and returns focus.
- **Phone controls:** round icon buttons of at least 44 px, full-width blue pill for a page's main action, floating bottom navigation.
- **Row actions on card lists:** wrap the row in `SwipeRow` (`src/components/ui/swipe-row.tsx`) and show `SwipeHint`. Actions open by swiping left or with the ⋯ button, so no action depends on a gesture. Label them with text and keep a confirmation on delete.
- **Portal navigation:** add pages to `src/components/layout/portal-navigation.ts`. The sidebar and the top bar title both read from it.
- **Form dialogs:** add `form-sheet` to the dialog, `form-sheet-header` to its title row and `form-sheet-footer` to the submit row, so both stay visible on phones.
- **Confirmations:** do not use `window.confirm`. For a form submit use `ConfirmSubmitButton` (`src/components/ui/confirm-submit-button.tsx`); otherwise use `ConfirmDialog` (`src/components/ui/confirm-dialog.tsx`). Both focus Cancel first.
- **Dropdowns:** use `Select` (`src/components/ui/select.tsx`), not `<select>`. Give it a `label`; with `name` it submits with the form.

## Loading and errors

A page draws its heading and its data-free actions first. Each data block sits in its own `PageSection` with a placeholder shaped like the content and an error title. A slow or failed block shows that state alone, with its own "Try again"; the rest of the page keeps working. Key the section by the URL filters it depends on. An action that depends on a record (such as Create loan) appears only after that record is confirmed to belong to the lender.
