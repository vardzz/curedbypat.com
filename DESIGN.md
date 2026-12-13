# Design System — Cured by Pat

> **Note:** These are placeholder tokens (warm neutral palette, one serif, one sans) per `docs/implementation_plan.md` Section 0. Replace with Jericho's finalized Figma/UI design tokens when available.

## 1. Colors

| Token             | Hex       | Usage                                          |
| ----------------- | --------- | ---------------------------------------------- |
| `--bg`            | `#FAF7F4` | Page background (warm alabaster)               |
| `--surface`       | `#FFFFFF` | Card and elevated surface background           |
| `--surface-muted` | `#F2ECE6` | Subtle section tint, pills, image placeholders |
| `--ink`           | `#1E1B18` | Primary headings and body text                 |
| `--ink-muted`     | `#5C534B` | Secondary text, captions, eyebrows             |
| `--border`        | `#E5DDD5` | Hairline dividers and card borders             |
| `--accent`        | `#8C5E4A` | Primary CTA background, active links           |
| `--accent-hover`  | `#734B3A` | Primary CTA hover state                        |
| `--accent-soft`   | `#F5EAE4` | Soft accent badge background                   |
| `--on-accent`     | `#FFFFFF` | Text on `--accent`                             |

All body text combinations (`--ink` and `--ink-muted` on `--bg`, `--surface`, and `--surface-muted`) meet WCAG AA (>= 4.5:1).

## 2. Typography

- **Display / Headings (`--font-serif`):** `Cormorant Garamond` (weights 500, 600, 700), self-hosted via `next/font/google`.
- **Body / UI (`--font-sans`):** `Plus Jakarta Sans` (weights 400, 500, 600, 700), self-hosted via `next/font/google`.

| Role         | Font  | Size (mobile -> desktop)             | Line Height | Tracking           |
| ------------ | ----- | ------------------------------------ | ----------- | ------------------ |
| Hero H1      | Serif | `2.5rem` (40px) -> `3.75rem` (60px)  | `1.08`      | `-0.02em`          |
| Section H2   | Serif | `1.875rem` (30px) -> `2.5rem` (40px) | `1.15`      | `-0.015em`         |
| Card H3      | Serif | `1.375rem` (22px) -> `1.5rem` (24px) | `1.25`      | `-0.01em`          |
| Eyebrow      | Sans  | `0.75rem` (12px)                     | `1.2`       | `0.14em` uppercase |
| Body         | Sans  | `1rem` (16px)                        | `1.6`       | `0`                |
| Small / Note | Sans  | `0.875rem` (14px)                    | `1.5`       | `0`                |

## 3. Spacing & Layout

- **Container:** `max-w-6xl` (`72rem` / `1152px`), horizontal padding `1rem` (16px) on mobile, `1.5rem` (24px) on `sm`, `2rem` (32px) on `lg`.
- **Section vertical rhythm:** `py-14` (`3.5rem`) on mobile, `py-20` (`5rem`) on `md+`.
- **Sticky header offset:** `scroll-margin-top: 5rem` (`80px`) on anchored sections.
- **Breakpoints:** Tailwind defaults (`sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`).

## 4. Radius & Shadows

- `--radius-sm`: `0.375rem` (6px) — tags, small badges
- `--radius-md`: `0.75rem` (12px) — inputs, small cards
- `--radius-lg`: `1rem` (16px) — technician cards, gallery frames
- `--radius-pill`: `9999px` — buttons
- `--shadow-card`: `0 1px 2px rgba(30, 27, 24, 0.05), 0 6px 20px rgba(30, 27, 24, 0.04)`

## 5. Component Patterns

- **Primary Button:** Pill (`rounded-full`), `--accent` background, `--on-accent` text, `min-h-[44px]`, `px-6 py-2.5`, `--accent-hover` on hover.
- **Secondary Button:** Pill (`rounded-full`), `--surface` background, `1px solid var(--border)`, `--ink` text, `min-h-[44px]`, `px-6 py-2.5`.
- **Card:** `--surface` background, `1px solid var(--border)`, `--radius-lg`, `--shadow-card`.
