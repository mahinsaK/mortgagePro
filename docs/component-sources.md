# MortgagePro — Mandatory Design Resources & Component Sources

This document records the investigation, evaluation, architectural decisions, and license compliance for all external design systems, UI libraries, and benchmark references evaluated during the MortgagePro SaaS transformation.

---

## 1. Resource Evaluation Matrix

| Resource | Official URLs | License | Decision | Architectural Role in MortgagePro |
|---|---|---|---|---|
| **Astryx by Meta** | `https://github.com/meta/astryx`<br>`https://astryx.atmeta.com` | **MIT License** | **Adopted as Architectural Reference** *(Rejected as runtime package)* | Semantic CSS custom property token hierarchy (surface, text, border, status, interactive layers) decoupled from component behavior, implemented natively in Tailwind CSS v4 (`src/styles/theme.css`). StyleX runtime rejected to prevent competing styling engines. |
| **gluestack UI** | `https://github.com/gluestack/gluestack-ui`<br>`https://gluestack.io` | **MIT License** *(core open-source)* | **Referenced for Mobile & Accessibility Patterns** *(Rejected as runtime package)* | Adopted mobile-first 44px+ hit targets, responsive bottom-sheet dialogs on mobile vs centered modals on desktop, WAI-ARIA field/error composition, and thumb-reachable field-collector ergonomics. React Native / Expo / NativeWind dependencies rejected for a browser-only Next.js application. |
| **Fluid Functionalism** | `https://fluidfunctionalism.com`<br>`https://www.fluidfunctionalism.com/docs/skill` | **MIT / Open-Source Registry** *(Micka Touillaud)* | **Adopted Principles & Interaction Patterns** | Adopted "motion as information" philosophy, zero-reflow typography, `tabular-nums` financial alignment, subtle surface elevation hierarchy, dense operational data-table states, and interruptible 120–200ms transitions with `prefers-reduced-motion` support. |
| **Devsloka UI** | `https://ui.devsloka.in/` | **MIT License** | **Selectively Referenced** *(Decorative effects rejected in portal)* | Adopted SSR-safe utility hook patterns (debounced filtering, clipboard copy feedback, click-outside/escape dismissal) and structured empty/error state guidance. Decorative background animations rejected inside operational tables and financial workflows. |
| **Animate UI** | `https://animate-ui.com`<br>`https://github.com/imskyleen/animate-ui` | **MIT + Commons Clause** *(Copyright © 2025 Elliot Sutton)* | **Selectively Adopted** *(Already installed: `@animate-ui/react@^2.4.6` & `motion@^14.14.0`)* | Selective motion primitives and micro-interactions (dialogs, drawers, popovers, tabs, status transitions) preserving Radix UI focus management, keyboard navigation, and `prefers-reduced-motion` compliance. |

---

## 2. Detailed Resource Evaluations

### 2.1 Astryx by Meta
- **Investigated**: Semantic token layers (`defineTheme`), decoupling of WAI-ARIA behavior from visual presentation, typography scales, component variants, and AI-agent-friendly conventions.
- **Why not installed as primary component runtime**: Astryx relies on StyleX. MortgagePro already runs Tailwind CSS v4 (`@tailwindcss/postcss`) and Radix UI primitives. Introducing StyleX would create a dual styling pipeline and increase bundle and build complexity.
- **What we adopted**:
  - Three-tier CSS custom property architecture in `src/styles/theme.css` (`--mp-bg-*`, `--mp-surface-*`, `--mp-text-*`, `--mp-border-*`, `--mp-brand-*`, `--mp-status-*`, `--mp-focus-*`).
  - Complete elimination of brittle `:root[data-theme="dark"] .bg-\[\#...\] !important` hex-override hacks in favor of intentional light and dark semantic palettes.

### 2.2 gluestack UI
- **Investigated**: WAI-ARIA Authoring Practices compliance, mobile-first layout composition, responsive drawers/sheets, and touch-friendly forms.
- **Why not installed as dependency**: Modern gluestack UI (v5) is architected around React Native, Expo, and NativeWind. Installing cross-platform native shims in a web-only Next.js 16 App Router project adds unnecessary weight.
- **What we adopted**:
  - Bottom-anchored sheets with `overscroll-behavior: contain` and `env(safe-area-inset-bottom)` on mobile viewports (`< 640px`), transitioning cleanly to centered modals or right-hand drawers on desktop.
  - Mobile field-collection ergonomics on `/collector/scan` (zoom-safe 16px+ inputs, one-tap scheduled daily payment fill, manual loan ID lookup fallback, payment method selector).

### 2.3 Fluid Functionalism
- **Investigated**: Official agent skill (`fluidfunctionalism.com/docs/skill`), proximity/hover preview mechanics, spring & easing discipline, surface hierarchy, sidebars, command menus, data tables, inputs, dialogs, date pickers, and form feedback.
- **What we adopted**:
  - **Motion communicates state**: Used strictly to clarify spatial origin (dialog/drawer entry, active tab/filter indicator, collapsible sidebar width, inline save/action confirmation).
  - **Weight without reflow & tabular figures**: Financial columns and KPI cards enforce `font-variant-numeric: tabular-nums` and consistent right alignment for comparable monetary figures.
  - **Dense operational calm**: Hairline borders (`1px solid var(--mp-border)`), subtle surface layering (`canvas` → `surface` → `surface-elevated`), and clean row hover highlighting without layout shifts.

### 2.4 Devsloka UI
- **Investigated**: Feedback components, empty states, progress indicators, navigation blocks, marketing layouts, and SSR-safe React hooks (`useDebounce`, `useClipboard`, `useLocalStorage`, `useOnClickOutside`).
- **What we adopted**:
  - Actionable empty states that distinguish between an empty collection ("No borrowers yet — Add your first borrower"), empty search/filter results ("No records match your filters — Clear filters"), and network failures ("Could not load records — Try again").
  - Clean clipboard and debounced search feedback patterns.
  - Strict exclusion of decorative glow/particle effects from authenticated financial workflows.

### 2.5 Animate UI (`@animate-ui/react`)
- **Investigated**: Official package (`@animate-ui/react@^2.4.6` already present in `package.json`), `imskyleen/animate-ui` agent skill guidelines, Radix UI drop-in animated primitives (`dialog`, `popover`, `tooltip`, `tabs`, `dropdown-menu`), and licensing.
- **Agent skill assessment**: Inspected `imskyleen/animate-ui` skill documentation and local `node_modules/@animate-ui/react` exports. Rather than executing an external network installer (`npx skills add`) or blindly running `@animate-ui/cli animate all`, we apply selective, accessible transitions directly within MortgagePro's shared `src/components/ui/*` primitives.
- **License compliance**:
  - `@animate-ui/react` is licensed under **MIT + Commons Clause** (`node_modules/@animate-ui/react/LICENSE.md`, Copyright © 2025 Elliot Sutton).
  - Commercial and production application use is explicitly permitted; only reselling or redistributing the library itself as a standalone component kit is restricted. License notice is preserved in `node_modules/@animate-ui/react/LICENSE.md` and documented here.

---

## 3. Existing Bundled Third-Party Notices Preserved

- **React Bits (`LightRays` on Public Landing Page)**: MIT License notice preserved at `src/components/marketing/REACT_BITS_LICENSE.md` (Copyright © 2025 David Haz).
- **Fintech Design References (`.agents/skills/fintech-design-references`)**: MIT License analyses from `VoltAgent/awesome-design-md` (`7bbe41f`) used purely as structural and typographic inspiration alongside public SaaS benchmarks (Stripe Dashboard, Linear, Mercury, Ramp, Wise Business). No proprietary assets, logos, or copy were reused.
