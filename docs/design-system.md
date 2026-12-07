# Design system

Only what exists in the code today. Planned work is in `redesign-roadmap.md`.

- **Tokens:** `--mp-*` custom properties in `src/styles/theme.css`, with light and dark values.
- **Status:** use `StatusBadge` (`src/components/ui/status-badge.tsx`). Tones are info, success, warning and neutral; the status word is always shown.
- **Public pages:** the landing and sign-in pages use light type weights, pill buttons and navy product bands. Reference: `.agents/skills/fintech-design-references`.
- **Dark mode:** older portal screens still rely on class overrides in `theme.css`. New styles should use tokens instead.
