# Cured by Pat: Landing Page Implementation Plan

**Scope:** landing page only. No booking engine, no admin, no login, no database.
**Result:** a fast, mobile-first, statically generated page that replaces the Carrd price list, with one configurable "Book now" link.

---

## 0. Inputs needed before coding

Do not start Phase 2 until these exist. Missing items get placeholders so work is not blocked.

| Input                                              | Source                | Placeholder if missing                   |
| -------------------------------------------------- | --------------------- | ---------------------------------------- |
| UI design (Figma or screenshots), including mobile | Jericho               | none, this blocks Phase 3                |
| Design tokens: colors, fonts, radius, spacing      | Jericho's design      | neutral palette, one serif and one sans  |
| Logo (SVG preferred)                               | Client                | text wordmark "CURED BY PAT"             |
| Technician photos (4)                              | Client                | initials avatar                          |
| Gallery images (6 from Carrd, more later)          | Carrd assets / client | the 6 Carrd images                       |
| Booking channel and URL                            | Client (to confirm)   | `#book` anchor with a "coming soon" note |
| Instagram / Facebook links                         | Client                | omit from footer                         |
| Location or contact info                           | Client                | omit                                     |

The 6 gallery images and all copy can be pulled from the current Carrd page. Confirm the client is fine with reuse (it is their own content, but get a yes in writing).

---

## 1. Tech decisions (fixed)

| Concern          | Decision                                                   | Note                                                                                                      |
| ---------------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Framework        | Next.js (App Router) + TypeScript                          | Same base the booking system will use later                                                               |
| Rendering        | Static generation (SSG) on Vercel                          | **Do not** use `output: 'export'`. It disables `next/image` optimization. Plain SSG on Vercel keeps both. |
| Styling          | Tailwind CSS                                               | Tokens mapped from the UI design                                                                          |
| Fonts            | `next/font` (self-hosted)                                  | No external font requests                                                                                 |
| Icons            | `lucide-react`                                             | Only the few icons needed                                                                                 |
| Lightbox         | Native `<dialog>` + small client component                 | No library                                                                                                |
| FAQ accordion    | Native `<details>/<summary>`                               | No JS needed                                                                                              |
| Animation        | CSS only (transitions, `prefers-reduced-motion` respected) | No animation library in v1                                                                                |
| Analytics        | `@vercel/analytics` for pageviews                          | Custom click events may need a paid plan; verify before relying on them                                   |
| Image processing | `sharp` in a one-off script                                | Converts to WebP and generates sizes                                                                      |
| Hosting          | Vercel                                                     | Preview per PR, production on `main`                                                                      |

**Dependency budget:** `next`, `react`, `react-dom`, `tailwindcss`, `lucide-react`, `@vercel/analytics`, and dev-only `sharp`, `typescript`, `eslint`, `prettier`. Add nothing else without a reason.

---

## 2. Target file structure

```
cured-by-pat/
├─ app/
│  ├─ layout.tsx              # fonts, metadata, analytics, <html lang="en">
│  ├─ page.tsx                # composes all sections
│  ├─ globals.css             # Tailwind layers + CSS variables (tokens)
│  ├─ opengraph-image.png     # 1200x630 link preview
│  ├─ icon.png / apple-icon.png
│  ├─ robots.ts
│  └─ sitemap.ts
├─ components/
│  ├─ layout/    Header.tsx, MobileMenu.tsx, Footer.tsx
│  ├─ sections/  Hero.tsx, Technicians.tsx, Pricing.tsx, Removal.tsx,
│  │             Gallery.tsx, CustomDesigns.tsx, Notes.tsx, Faq.tsx, FinalCta.tsx
│  └─ ui/        BookingButton.tsx, SectionHeading.tsx, TechnicianCard.tsx,
│                PriceRow.tsx, Lightbox.tsx, Container.tsx
├─ content/
│  ├─ site.ts                 # brand, tagline, nav, socials, bookingChannel, SEO
│  ├─ technicians.ts
│  ├─ services.ts
│  ├─ removal.ts
│  ├─ gallery.ts
│  ├─ faq.ts
│  └─ notes.ts
├─ lib/
│  ├─ types.ts                # Technician, Service, GalleryItem, BookingChannel...
│  ├─ format.ts               # formatPeso(1000) -> "₱1,000"
│  └─ jsonld.ts               # LocalBusiness structured data builder
├─ public/
│  ├─ technicians/
│  ├─ gallery/                # optimized WebP + thumbs
│  └─ brand/                  # logo.svg
├─ scripts/
│  └─ optimize-images.mjs
├─ DESIGN.md                  # tokens and rules from Jericho's UI design
└─ implementation_plan.md
```

---

## 3. Phases

Each phase ends with a **checkpoint**. Do not move on until the checkpoint passes.

### Phase 1: Project setup

**Tasks**

1. Create the app: `npx create-next-app@latest cured-by-pat --ts --tailwind --eslint --app --src-dir=false --import-alias "@/*"`
2. Install: `lucide-react`, `@vercel/analytics`; dev: `sharp`, `prettier`, `prettier-plugin-tailwindcss`
3. Set `strict: true` in `tsconfig.json`
4. Add scripts: `typecheck` (`tsc --noEmit`), `format`, and keep `lint` and `build`
5. Create the folder structure from section 2 with empty files where needed
6. Initialize git, push to GitHub, connect to Vercel (preview deployments on)

**Checkpoint:** `npm run lint && npm run typecheck && npm run build` pass; the default page deploys to a Vercel preview URL.

### Phase 2: Design tokens and base styles

**Tasks**

1. Fill `DESIGN.md` from the UI design: colors, type scale, spacing, radius, shadows, breakpoints, button and card styles
2. Define tokens as CSS variables in `globals.css`, and map them in the Tailwind theme (colors, fonts, radius)
3. Load fonts with `next/font` in `layout.tsx`; expose them as CSS variables
4. Base styles: body color and background, heading scale, link focus ring, `scroll-behavior: smooth` (disabled under `prefers-reduced-motion`), `scroll-margin-top` for sticky-header anchors
5. Build `Container` (max width and horizontal padding) and `SectionHeading` (eyebrow, title, subtitle)

**Checkpoint:** a scratch page showing the type scale, color swatches, and a button renders correctly at 375px and 1280px and matches the design.

### Phase 3: Content layer

**Tasks**

1. Define types in `lib/types.ts`:

```ts
export type BookingChannel = {
  type: "instagram-dm" | "messenger" | "external-link" | "anchor";
  url: string;
  label: string;
};

export type Technician = {
  id: string;
  name: string;
  title: string;
  photo?: string;
  specialties: string[];
  startingPrice: number;
  priceLabel?: string; // e.g. "Introductory rate"
};

export type Service = {
  id: string;
  name: string;
  category: "set" | "pedicure" | "addon";
  startingPrice?: number;
  note?: string;
};

export type RemovalItem = { id: string; label: string; price: number };

export type GalleryItem = {
  id: string;
  src: string;
  thumb: string;
  alt: string;
  caption?: string;
  tags: string[];
  source: "manual" | "instagram";
  sourceId?: string;
};
```

2. Seed the content files with the Carrd copy (**verbatim, do not rewrite the client's wording**):
   - `technicians.ts`: Miss Pat (MASTER Nail Tech, 1000), Miss Aly (MASTER Nail Tech, 900), Miss Aira (PEDICURE SPECIALIST, 800), Miss Anna (INTRODUCTORY RATE, 699), each with its specializations
   - `removal.ts`: Cured by Pat's work 250, foreign work 350
   - `notes.ts`: the five pricing notes and the removal advance-notice text
   - `site.ts`: brand name, tagline "Thoughtfully detailed. Beautifully done.", intro paragraph, booking CTA text, `bookingChannel` (placeholder `{ type: "anchor", url: "#book", label: "Book now" }`)
3. `lib/format.ts`: `formatPeso(n)` using `Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", maximumFractionDigits: 0 })`
4. Verify that `gallery.ts` is shaped so a script can overwrite it later without touching components

**Checkpoint:** typecheck passes; a quick temporary dump of the content on the page shows all four techs with correct prices and specializations.

### Phase 4: Images

**Tasks**

1. Download the 6 gallery images from the Carrd page into `/scripts/input/gallery/` (not committed)
2. Write `scripts/optimize-images.mjs` with `sharp`: for each input, output a WebP at 1600px wide max (quality about 80) and a 480px thumb into `public/gallery/`; strip metadata (**removes EXIF and location data**)
3. Generate `alt` text per image manually (describe the nails, not "image 1")
4. Fill `content/gallery.ts` with the outputs
5. Prepare technician photos the same way (square crop, 800px), or leave the initials-avatar fallback

**Checkpoint:** every file in `public/gallery` is under about 250 KB; `gallery.ts` has real alt text for every item.

### Phase 5: Layout components

**Tasks**

1. `BookingButton`: reads `siteConfig.bookingChannel`; renders an `<a>` with the right `href`; adds `target="_blank"` and `rel="noopener noreferrer"` for external channels; accepts `variant` (primary, secondary), `label` override, and `location` (for analytics); fires a tracked event on click (no-op if unavailable)
2. `Header`: sticky; logo or wordmark, anchor nav from `site.nav`, `BookingButton` (compact)
3. `MobileMenu`: hamburger toggle, focus trap or `<dialog>`, closes on link click and on Escape, locks body scroll while open
4. `Footer`: brand, social links, copyright, "back to top"

**Checkpoint:** header is usable at 375px, menu opens and closes by touch and keyboard, all anchor links scroll to the correct offset.

### Phase 6: Sections (build in this order, one at a time)

For each section: build to the design, confirm at 375, 768, and 1280px, then commit.

| #   | Component                        | Content source                   | Notes                                                                                                                                                                                                                                |
| --- | -------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | `Hero`                           | `site.ts`                        | Brand, tagline, intro, primary CTA. Keep the largest image `priority`.                                                                                                                                                               |
| 2   | `Technicians` + `TechnicianCard` | `technicians.ts`                 | Photo, title badge, specialties list, "starts at ₱X" (plus `priceLabel`), "Book with [name]" button. Grid: 1 column on mobile, 2 on tablet, 4 or 2×2 on desktop per design.                                                          |
| 3   | `Pricing`                        | `technicians.ts` / `services.ts` | If the design repeats prices outside the cards, use `PriceRow`; otherwise skip this section and keep prices in the cards. Include the "starting rates" caption.                                                                      |
| 4   | `Removal`                        | `removal.ts`, `notes.ts`         | Two rows plus the advance-notice paragraph.                                                                                                                                                                                          |
| 5   | `Gallery`                        | `gallery.ts`                     | Grid of thumbs, `loading="lazy"`, fixed aspect ratio, opens `Lightbox`. Optional tag filter only if the design includes it.                                                                                                          |
| 6   | `CustomDesigns`                  | `site.ts`                        | "Have a specific nail inspiration in mind?" copy, "Custom designs are individually quoted", CTA to the booking channel.                                                                                                              |
| 7   | `Notes`                          | `notes.ts`                       | Important pricing notes as a list.                                                                                                                                                                                                   |
| 8   | `Faq`                            | `faq.ts`                         | `<details>` accordion. Seed questions come from the pricing notes (How is pricing decided? Do I need to tell you about removal? How do I get a quote for custom designs?). Confirm any additional FAQ with the client before adding. |
| 9   | `FinalCta`                       | `site.ts`                        | "Ready for your next nail appointment?" + `BookingButton`. Give it `id="book"`.                                                                                                                                                      |

**Lightbox spec:** native `<dialog>` opened with `showModal()`; shows the full image, caption, close button, previous and next buttons; keyboard: Escape closes, arrow keys navigate; focus returns to the clicked thumbnail on close; preload the adjacent image; clicking the backdrop closes.

**Checkpoint:** all nine sections render with real content; no layout overflow at 320px; lightbox works with mouse, touch, and keyboard.

### Phase 7: SEO and sharing

**Tasks**

1. `layout.tsx` `metadata`: title, description (reuse the Carrd description), `metadataBase`, canonical, `openGraph` (type website, locale `en_PH`), `twitter` (`summary_large_image`)
2. `app/opengraph-image.png` at 1200×630, built from the brand (logo plus tagline). The Instagram and Messenger link preview uses it, so check how it looks.
3. Favicon and `apple-icon` from the logo
4. `lib/jsonld.ts`: `LocalBusiness` (or `BeautySalon`) with name, description, image, social `sameAs`, and `makesOffer` listing the services; render as `<script type="application/ld+json">` in `page.tsx`. **Omit address and phone unless the client gives them.**
5. `robots.ts` and `sitemap.ts`
6. `<html lang="en">`; semantic landmarks (`header`, `main`, `section` with `aria-labelledby`, `footer`)

**Checkpoint:** social-preview debuggers show the correct title, description, and image; the JSON-LD validates in Google's Rich Results test.

### Phase 8: Performance and accessibility

**Tasks**

1. Every `next/image` has `width`, `height` (or `fill` with a sized parent) and a correct `sizes` string; only the hero image is `priority`
2. No client component unless interaction requires it (only `MobileMenu`, `Lightbox`, `BookingButton` click tracking, and the gallery grid wrapper that opens the lightbox)
3. Check that fonts cause no layout shift (use `display: swap` with size-adjusted fallback, which `next/font` does by default)
4. Accessibility pass: color contrast at least 4.5:1 for body text, visible focus rings, `alt` on all images, buttons vs. links used correctly, `prefers-reduced-motion` honored, tap targets at least 44px
5. Run Lighthouse on mobile for the production build

**Targets (mobile, production build):** Performance 90+, Accessibility 95+, Best Practices 95+, SEO 100; LCP under 2.5 s; CLS under 0.1.

**Checkpoint:** targets met, or deviations documented with a reason.

### Phase 9: Analytics

**Tasks**

1. Add `<Analytics />` from `@vercel/analytics/next` in `layout.tsx`
2. In `BookingButton`, call a small `trackBookClick(location)` wrapper. If custom events are not available on the current Vercel plan, make the wrapper a no-op and document it, or swap the provider (Plausible or Umami) behind that single function so no component changes.
3. Keep the `utm_source=ig` links in the Instagram bio so traffic is attributable

**Checkpoint:** pageviews appear in the dashboard after a preview visit; the click wrapper does not throw when analytics is blocked.

### Phase 10: QA

| Check            | How                                                                                                                                                    |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Content accuracy | Compare every price, name, and specialization against the Carrd page, line by line                                                                     |
| Devices          | iPhone Safari, Android Chrome, and one desktop browser; also check the in-app browser inside Instagram, since that is where most visitors will open it |
| Breakpoints      | 320, 375, 768, 1024, 1440                                                                                                                              |
| Links            | Every anchor, social link, and the booking channel link                                                                                                |
| Lightbox         | Touch swipe not required, but taps, keyboard, and focus return must work                                                                               |
| No-JS            | Content, prices, and nav links still readable                                                                                                          |
| Slow network     | Throttle to Fast 3G; layout should not jump                                                                                                            |
| Spelling         | Brand name "Cured by Pat" and all tech names                                                                                                           |

**Optional automated smoke test (Playwright):** loads the page, asserts four technician cards and the correct prices, opens and closes the lightbox, and checks that the "Book now" button's `href` equals `bookingChannel.url`.

### Phase 11: Launch

1. Client reviews the Vercel preview and approves
2. Confirm the final `bookingChannel` with the client and update `content/site.ts`
3. Add the custom domain (if any) in Vercel and update `metadataBase`, canonical URL, and sitemap
4. Merge to `main`; verify production
5. Update the Instagram bio link; keep the Carrd page live for a few days, then redirect or retire it
6. Hand over a one-page guide: how to request a price or content change, and the response time you offer

---

## 4. The one thing that will change later

`bookingChannel` in `content/site.ts` is the only place that depends on the unanswered client question. Examples:

```ts
// Instagram DM
{ type: "instagram-dm", url: "https://ig.me/m/<handle>", label: "Book via Instagram" }

// Facebook Messenger
{ type: "messenger", url: "https://m.me/<page>", label: "Book via Messenger" }

// Existing booking page
{ type: "external-link", url: "https://...", label: "Book now" }
```

`BookingButton` adds the right `target` and `rel`. Nothing else in the codebase should reference the channel.

---

## 5. Rules for AI coding agents (paste into your rules or skills file)

- Follow `DESIGN.md` for every visual decision; never invent colors, fonts, or spacing.
- All copy and prices come from `content/*.ts`; **never hardcode them in components** and never rewrite the client's wording.
- Use only the dependencies listed in section 1; ask before adding any other.
- Server components by default; add `"use client"` only for interaction.
- Always use `next/image` with explicit sizing; never use raw `<img>` for content images.
- Only `BookingButton` may reference `bookingChannel`.
- After each task, run `npm run lint && npm run typecheck`; run `npm run build` at every checkpoint.
- Safe to run without asking: install listed dependencies, lint, typecheck, build, format, and the image optimization script. Ask before deleting files outside the repo or changing git remotes.
- Commit after each completed phase with a clear message.

---

## 6. Definition of done

- [ ] All nine sections match the UI design at 375, 768, and 1280px
- [ ] Every price and name matches the Carrd source
- [ ] Prices render through `formatPeso`; no hardcoded copy in components
- [ ] "Book now" and "Book with [name]" all use the single `bookingChannel`
- [ ] Gallery lightbox works with mouse, touch, and keyboard
- [ ] Lighthouse mobile targets met (section 3, Phase 8)
- [ ] Open Graph preview verified for Instagram and Messenger
- [ ] Opens correctly inside the Instagram in-app browser
- [ ] Analytics receiving pageviews
- [ ] Client approval received; production deployed; Instagram bio link updated

---

## 7. Deliberately not in this plan

Booking form, availability, admin, login, payments, notifications, database, customer accounts, Instagram sync. The `content/` files and `GalleryItem.source` field already leave room for the later booking system and the Instagram script.
