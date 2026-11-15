# Design tokens & shared UI

Tokens are defined once in the `@theme` block of `frontend/src/app/[locale]/globals.css` (Tailwind 4) and point at the CSS variables in the same file, so legacy classes such as `bg-(--orange-50)` and the token names stay in sync. Use the token names in new code.

| Token | Class examples | Use |
|---|---|---|
| `primary` | `bg-primary`, `text-primary` | brand orange: header, prices, highlights |
| `ink` | `text-ink`, `bg-ink` | main text, dark buttons |
| `muted` | `text-muted` | secondary text |
| `surface` | `bg-surface` | page background |
| `line` | `border-line` | borders, dividers |
| `link`, `info`, `success`, `warning`, `danger` | `text-link`, `text-danger` | states |
| type scale | `text-caption`, `text-body`, `text-title`, `text-heading`, `text-display` | font size + line height |
| radius | `rounded-field`, `rounded-card` | inputs/buttons, cards/panels |
| shadow | `shadow-card` | raised cards |

Breakpoints (unchanged): `sm 672`, `md 768`, `lg 1024`, `xlg 1056`, `xl 1312`, `xxl 1440`. Check every change at **375 / 768 / 1440 px**.

## Shared components

| Component | Path | Notes |
|---|---|---|
| `Button` | `src/app/[locale]/components/button` | icon-only buttons get a translated `aria-label` from the icon; pass `aria-label` to override |
| `TextField`, `FormError`, `FormSuccess`, `AuthCard` | `src/app/[locale]/register/components/auth-ui.tsx` | labelled inputs with error/hint text |
| `Card` | `src/shared/ui/card` | white raised panel (`rounded-card`, `shadow-card`); pass `className` for width and spacing |
| `EmptyState` | `src/shared/ui/empty-state` | illustration + message for empty lists |
| `Modal` | `src/shared/ui/modal` | accessible dialog: `role="dialog"`, Escape and backdrop close, focus moves in and back |
| `BaseSkeleton` | `src/shared/ui/loading-skeleton` | loading placeholders |

## Accessibility checklist
- Every input has a visible label or `aria-label`; placeholders are not labels.
- Icon-only controls have an accessible name.
- Images: meaningful `alt`, or `alt=""` when decorative.
- Text in all three languages (`messages/{en,tk,ru}.json`); no hard-coded UI strings. `npm run i18n:check` (also in CI) fails when the files differ or a used key is missing.
- Dates: use `useDateLabel` (`src/shared/hooks/date-label.ts`), not `Intl` — browsers have no Turkmen date data.
- Known contrast gap: white text on brand orange (`#F6A643`) is ~2:1 — use `text-ink` on orange for small text; large bold text only on orange buttons.
