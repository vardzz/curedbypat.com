# Design System — Cured by Pat

> **Direction:** Tactile Atelier & Editorial Menu — uniting the **Carrd** price-list aesthetic (warm brown gingham textile framing crisp ivory paper sheets, deep espresso ink, and script headers) with the **Beacons** brand presence (3D liquid-chrome emblem, Sta. Rosa, Laguna studio identity, TikTok + Instagram social links, and 50/50 split photo-and-booking cards).

---

## 1. Locked Sections (Leave As-Is)

Per project direction, the following components are **locked** and must not be redesigned:

- **Navbar:** `src/app/components/layout/Navbar.tsx` (transparent blurred sticky header with adaptive contrast)
- **Hero:** `src/app/components/sections/Hero.tsx` & `src/app/components/ui/HeroShowcase.tsx`
- **Gallery:** `src/app/components/sections/Gallery.tsx` & `src/app/components/ui/GalleryGrid.tsx`

---

## 2. Anti-AI-Slop Principles

1. **No synthetic illustrations or filler SVG props:** Use real salon/nail photography (`public/brand/hero-salon.webp`, `public/gallery/*`) and authentic textiles (`public/brand/gingham.webp`) instead of decorative vector lamps or blobs.
2. **No generic SaaS card grids:** Avoid wrapping every list in identical rounded-box cards with bullet dots. Use editorial ledgers, hairline dividers (`1px solid`), and numbered indices (`01`, `02`, `03`) for policies and FAQs.
3. **Material contrast over color noise:** Alternate between **warm gingham textile**, **crisp ivory paper (`#FAF6F0` / `#FFFFFF`)**, and **deep espresso (`#2B1B12` / `#1E1B18`)** — never rainbow gradients or neon accents.
4. **Restrained typography:** Pair **Script** (`Alex Brush`, only for delicate signature accents) with **Editorial Serif** (`Cormorant Garamond`, headings & prices) and **Clean Sans** (`Plus Jakarta Sans`, body, specs, and UI controls).

---

## 3. Colors

| Token                 | Hex                      | Usage                                     |
| --------------------- | ------------------------ | ----------------------------------------- |
| `--bg`                | `#FAF6F0`                | Primary ivory paper background            |
| `--surface`           | `#FFFFFF`                | Elevated paper sheet & clean card surface |
| `--surface-muted`     | `#EFE5D8`                | Warm stone tint, pills, initials badge    |
| `--ink`               | `#2B1B12`                | Primary headings, prices, and body text   |
| `--ink-muted`         | `#6B5747`                | Secondary text, captions, eyebrows        |
| `--border`            | `rgba(43, 27, 18, 0.12)` | Crisp 1px hairline dividers               |
| `--accent`            | `#7A4E36`                | Warm espresso-terracotta editorial accent |
| `--accent-dark`       | `#3A271C`                | Primary dark pill CTA background          |
| `--accent-dark-hover` | `#4B3426`                | Primary dark pill CTA hover state         |
| `--on-dark`           | `#FAF7F4`                | Text on dark espresso surfaces            |

All body text combinations (`--ink` and `--ink-muted` on `--bg`, `--surface`, and `--surface-muted`) meet WCAG AA (>= 4.5:1).

---

## 4. Typography

- **Signature Script (`--font-script`):** `Alex Brush` (400) — used sparingly for the Navbar wordmark and delicate editorial signatures (e.g., _Service Menu & Pricing_).
- **Display / Editorial Serif (`--font-serif`):** `Cormorant Garamond` (500, 600, 700, normal + italic) — section titles, technician names, service titles, prices.
- **UI & Body Sans (`--font-sans`):** `Plus Jakarta Sans` (400, 500, 600, 700) — eyebrows, specialties, descriptions, notes, buttons.

| Role             | Font   | Size (mobile -> desktop)             | Line Height | Tracking           |
| ---------------- | ------ | ------------------------------------ | ----------- | ------------------ |
| Section H2       | Serif  | `2.25rem` (36px) -> `3.25rem` (52px) | `1.08`      | `-0.015em`         |
| Signature Accent | Script | `1.75rem` (28px) -> `2.25rem` (36px) | `1.1`       | `0.01em`           |
| Card / Ledger H3 | Serif  | `1.25rem` (20px) -> `1.65rem` (26px) | `1.2`       | `-0.01em`          |
| Eyebrow          | Sans   | `0.6875rem` (11px)                   | `1.2`       | `0.22em` uppercase |
| Body             | Sans   | `0.9375rem` (15px) -> `1rem` (16px)  | `1.6`       | `0`                |
| Small / Caption  | Sans   | `0.8125rem` (13px)                   | `1.5`       | `0`                |

---

## 5. Layout, Framing & Rhythm

- **Container:** `max-w-6xl` (`72rem` / `1152px`), horizontal padding `1rem` (16px) -> `1.5rem` (24px) -> `2rem` (32px).
- **Carrd Paper-on-Gingham Frame:** Signature sections (`Pricing` and `FinalCta`) sit as crisp ivory/white editorial sheets framed by the woven brown gingham pattern (`public/brand/gingham.webp`).
- **Beacons 50/50 Split Block:** Featured callout (`CustomDesigns`) uses a rounded 50/50 split card (photography on one half, warm muted/espresso copy & CTA on the other).
- **Section Rhythm:** `py-16 md:py-24` with `scroll-margin-top: 5rem` on all anchored `[id]` sections.

---

## 6. Section Upgrade Blueprint (Excluding Locked Hero & Gallery)

| Section                                                   | Current Issue                                         | Upgraded Editorial Design                                                                                                                                                                                                                                                                                                 |
| --------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Technicians** (`Technicians.tsx`, `TechnicianCard.tsx`) | Good structure, can feel tighter & more refined       | Crisp ivory cards with subtle hairline border, cleaner spacing, refined initial monogram + role pill, italic accent on `Meet your *nailtechs*`, and consistent bottom-aligned pricing + CTA.                                                                                                                              |
| **Pricing / Service Menu** (`Pricing.tsx`)                | Decorative SVG lamp & blurred circles feel artificial | Authentic **Carrd-inspired framed menu**: woven gingham background (`bg-[url('/brand/gingham.webp')]`) framing a centered white/ivory editorial sheet (`max-w-4xl`), script `"Service Menu & Pricing"` + `"CURED BY PAT"` header, clean ledger rows with left nail thumbnails, hairline dividers, and serif `₱X` pricing. |
| **Removal** (`Removal.tsx`)                               | Slightly generic card padding & contrast              | Refined horizontal ledger cards on `#FAF6F0` with crisp `1px` borders, inset rounded thumbnails, clean vertical rule, and high-contrast serif pricing (`₱250` / `₱350`).                                                                                                                                                  |
| **Custom Designs** (`CustomDesigns.tsx`)                  | Plain single-box banner                               | **Beacons-inspired 50/50 split card**: left half shows a full-bleed custom nail art photo; right half is a warm muted/espresso panel with _"Have a specific nail inspiration in mind?"_, _"Custom designs are individually quoted"_, and dark pill CTA.                                                                   |
| **Notes / Policies** (`Notes.tsx`)                        | Generic bulleted box                                  | **Editorial numbered ledger (`01`–`05`)** on `#FAF6F0` with a 2-column split (left: sticky/compact section heading; right: clean `divide-y` list with serif index numbers `01`–`05`).                                                                                                                                     |
| **FAQ** (`Faq.tsx`)                                       | Separate boxed cards look repetitive                  | **Minimalist `<details>` ledger**: `divide-y` hairline rows with `01`–`03` serif numbers, `+ / −` or rotating chevron, generous vertical padding, no heavy box shadows.                                                                                                                                                   |
| **Final CTA** (`FinalCta.tsx`)                            | Flat tinted box                                       | **Carrd + Beacons finale**: framed over the gingham canvas with the 3D liquid-chrome `curedbypat-logo.png` emblem, `Sta. Rosa, Laguna` location tag, _"Ready for your next nail appointment?"_, and centered `BookingButton`.                                                                                             |
| **Footer** (`Footer.tsx`)                                 | Minimal placeholder                                   | Deep espresso (`#1E1B18`) editorial footer with logo emblem, `Sta. Rosa, Laguna`, Instagram (`@curedbypat_catalogue`) + TikTok links, copyright, and `"Back to top"`.                                                                                                                                                     |
