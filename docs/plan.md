# Cured by Pat: Website Plan

> **Current scope: Phase 1, landing page only.**
> Booking, admin, and login are **deferred** until the client confirms how they take bookings today (Instagram DM, Facebook DM, or something else). The full booking and admin design is kept in Part B so no work is lost.

---

# Part A: Phase 1, Landing Page

## A1. Goal

Replace the Carrd price list with a branded, fast, mobile-first landing page that shows the services, pricing, nailtechs, and gallery, and sends visitors to the client's existing booking channel through a single, swappable "Book now" link.

Most traffic will arrive from the Instagram bio link, so the mobile experience comes first.

## A2. Content inherited from the Carrd page

| Item | Details |
|---|---|
| Nailtechs | Miss Pat (Master, ₱1,000), Miss Aly (Master, ₱900), Miss Aira (Pedicure Specialist, ₱800), Miss Anna (Introductory, ₱699). Prices are base prices for a plain set. |
| Specializations | Russian Manicure, BIAB Overlay, Soft Gel Extensions, Intricate/Extreme Designs, Smart Dry Pedicure, Minimalist Sets, etc. |
| Removal | ₱250 (own work), ₱350 (other salons). Must be declared in advance so enough time is allotted. |
| Custom designs | Quoted individually from an inspiration photo. |
| Gallery | 6 inspiration images today |
| Pricing notes | All prices are starting rates; final price depends on length, design complexity, and add-ons; confirm before the appointment |

## A3. Scope

**In scope**
- Hero, nailtechs, services and pricing, removal rates, gallery, custom design info, pricing notes and policies, FAQ, booking call-to-action, footer with contact and social links
- SEO, Open Graph preview (so the IG link preview looks good), analytics
- Content that is easy to update through one file

**Out of scope for now**
- Booking engine, availability, customer data
- Admin dashboard and login
- Payments, accounts, notifications
- Live Instagram sync (the script comes later and feeds the gallery file)

## A4. Architecture

With no backend, this is a **static site**. That keeps it fast, free to host, and nearly maintenance-free.

```mermaid
flowchart LR
  V[Visitor from IG bio / search] --> CDN[Vercel CDN - static pages]
  CDN --> V
  V -->|Book now| CH[Booking channel - IG DM / FB Messenger / link]
  Dev[Developer edits content files] --> Repo[Git repo] --> Build[Vercel build] --> CDN
  Script[Instagram script - later] -.->|writes gallery.json + images| Repo
```

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js (App Router, static export or SSG) + TypeScript | Same stack you'd use for the later booking system, so nothing gets rebuilt |
| Styling | Tailwind CSS, with design tokens taken from your UI design | Fast to translate a design system into code |
| Content | Typed content files in the repo (`content/*.ts` or JSON) | No database needed yet; easy edits by you |
| Images | `next/image`, WebP, stored in `/public` | Fast loads, responsive sizes |
| Hosting | Vercel (free tier is fine) | Instant deploys, CDN, previews |
| Analytics | Vercel Analytics or Plausible | See how much traffic comes from Instagram |
| Fonts | `next/font` (self-hosted) | No layout shift, no external requests |

### Key decision: one configurable booking channel

Since the booking channel is unknown, the "Book now" button reads from a single config value, so switching channels is a one-line change.

```ts
// content/site.ts
export const bookingChannel = {
  type: "instagram-dm",            // "instagram-dm" | "messenger" | "external-link" | "form" (later)
  url: "https://ig.me/m/<handle>", // or https://m.me/<page>, or the existing booking link
  label: "Book via Instagram",
};
```

Every "Book now" and "Book with [tech]" button uses this value. When the booking system exists later, you only change `type` to `"form"` and point it to `/book`.

### Content model (shaped like the future database)

Keep the files shaped like the tables in Part B, so migrating to a database later is a copy and paste, not a rewrite.

```
content/
├─ site.ts          # brand name, tagline, contact, social links, bookingChannel, SEO
├─ technicians.ts   # id, name, title, bio?, photo, specialties[], startingPrice
├─ services.ts      # id, name, category, description?, startingPrice, notes?
├─ removal.ts       # id, label, price
├─ gallery.ts       # id, image, thumb, caption?, tags[], source ("manual"|"instagram"), sourceId?
├─ faq.ts           # question, answer
└─ policies.ts      # pricing notes and booking reminders
```

The later Instagram script only needs to write `gallery.ts` (or `gallery.json`) and add images to `/public/gallery`. The page itself doesn't change.

## A5. Page Structure

Single page with anchor navigation. Section order, adapt to your UI design:

1. **Header:** logo, anchor links, "Book now"
2. **Hero:** brand name, tagline ("Thoughtfully detailed. Beautifully done."), primary CTA
3. **Meet your nailtechs:** four cards (photo, title, specialties, "starts at ₱X", "Book with [name]")
4. **Services and pricing:** plain sets by tech, pedicure, with the "starting rates" note
5. **Removal services:** two rows plus the advance notice message
6. **Gallery:** grid with lightbox, optional tag filter
7. **Custom designs:** how quotes work and what to send (inspiration photo), with a CTA to the booking channel
8. **Important notes and policies**
9. **FAQ**
10. **Final CTA:** "Ready for your next nail appointment?"
11. **Footer:** social links, location or contact, copyright

### Component list

`Header`, `Hero`, `SectionHeading`, `TechnicianCard`, `PriceTable`, `ServiceCard`, `RemovalList`, `GalleryGrid`, `Lightbox`, `CustomDesignCallout`, `NoticeList`, `FAQAccordion`, `BookingButton`, `Footer`.

`BookingButton` is the only component that reads `bookingChannel`.

## A6. Performance, SEO, and Analytics

- Statically generated; target Lighthouse mobile score of 90 or higher
- Images: WebP, responsive `sizes`, lazy-load below the fold, explicit width and height to avoid layout shift
- Reuse the Carrd meta title and description; add an Open Graph image (1200×630) for the Instagram and Messenger link preview
- `LocalBusiness` JSON-LD (name, services, price range, social profiles)
- Track the `utm_source=ig` traffic from the current Carrd link, and track clicks on the "Book now" button as an event, so you can show the client how many visitors tried to book
- Accessibility: contrast, focus states, alt text, keyboard-friendly lightbox and accordion

## A7. Deployment and Handover

- Repo on GitHub, deploy on Vercel, production on a custom domain if the client has one (otherwise the free `.vercel.app` domain at first)
- Keep the Carrd page live until the new site is approved, then point the Instagram bio link to the new site
- **Updating content:** you edit the content files and push; Vercel redeploys in about a minute. This is acceptable while the site is static and the client rarely changes prices.

## A8. UI Handoff (landing page)

| Section | Data it needs | Actions |
|---|---|---|
| Header | logo, nav links | anchor scroll, Book now |
| Hero | brand name, tagline | Book now |
| Nailtechs | name, title, photo, specialties, starting price | "Book with [name]" |
| Services and pricing | service name, category, starting price, notes | none |
| Removal | label, price, advance-notice text | none |
| Gallery | image, thumb, caption, tags | filter, open lightbox, next/prev |
| Custom designs | explanatory copy | CTA to the booking channel |
| Notes and FAQ | text lists | expand/collapse |
| Footer | social links, contact | open links |

**States to design:** mobile menu open, lightbox open, image loading placeholder, FAQ expanded, and a short fallback if the booking link is unavailable.

## A9. Phase 1 Milestones

| Step | Deliverable |
|---|---|
| 1 | Your UI design (design tokens, sections, components) |
| 2 | Repo setup, Tailwind tokens, content files seeded from Carrd |
| 3 | Build sections and components, mobile first |
| 4 | Gallery, lightbox, SEO, Open Graph image, analytics |
| 5 | QA on real phones, client review and revisions |
| 6 | Launch: domain, update the Instagram bio link |

## A10. Open Questions (needed for Phase 1)

1. **How do customers contact or book today?** (Instagram DM, Facebook Messenger, other.) This sets `bookingChannel`.
2. What are the exact Instagram and Facebook handles or page links?
3. Do they have brand assets (logo, colors, fonts) and photos of each nailtech?
4. Do they sell **products**, or only services? (The brief mentioned products; the Carrd page lists none.)
5. Do they own a domain?
6. Is the client fine with you reusing their Instagram photos on the site (needed before the Instagram script)?
7. Is there a physical address or only appointment by DM, and should a map or location be shown?

---

# Part B: Deferred (Booking System and Admin)

> **Not part of Phase 1.** Kept for later, once the client confirms how they handle bookings. The content files in Part A are shaped to match the tables here.
> **Gap noted:** an admin area needs a login page (`/admin/login`), which this section did not list in the repo structure or UI handoff. Add it when this phase starts.

## 1. Overview

**Client:** Cured by Pat (nail salon)
**Today:** a static Carrd.co one-pager (service menu and price list). The booking link is an empty placeholder and bookings presumably happen over Instagram DMs.
**Goal:** a branded, mobile-first website where customers can browse services, see nailtechs and starting prices, view a gallery, and **book an appointment online**. The owner manages everything from an admin panel.

### Content inherited from the Carrd page

| Item | Details |
|---|---|
| Nailtechs | Miss Pat (Master, ₱1,000), Miss Aly (Master, ₱900), Miss Aira (Pedicure Specialist, ₱800), Miss Anna (Introductory, ₱699). Prices are base prices for a plain set. |
| Specializations | Russian Manicure, BIAB Overlay, Soft Gel Extensions, Intricate/Extreme Designs, Smart Dry Pedicure, Minimalist Sets, etc. |
| Removal | ₱250 (own work), ₱350 (other salons). Must be declared in advance so enough time is allotted. |
| Custom designs | Quoted individually from an inspiration photo; final price depends on length, complexity, and add-ons. |
| Gallery | Design inspirations (6 images today) |
| Policies | All prices are starting rates; confirm final service and price before the appointment |

---

## 2. Goals & Non-Goals

### Goals (v1)
- Public landing page: services, prices, nailtechs, gallery, policies
- Online booking with per-technician availability
- Inspiration photo upload and custom-design quote request
- Admin dashboard to manage bookings, schedules, services, prices, and gallery
- Email confirmations and status updates
- Fast on mobile (most traffic will come from the Instagram bio link)

### Non-Goals (v1)
- Customer accounts and login (guest booking with a reference code only)
- Online payments and deposits (designed for, built in v2)
- Multi-branch support
- Native mobile app

---

## 3. Users & Roles

| Role | Capabilities |
|---|---|
| **Customer** (guest) | Browse, book, upload inspiration, view or cancel a booking via a reference link |
| **Owner / Admin** | Everything: staff, services, prices, schedules, bookings, gallery, settings |
| **Nailtech** (optional, v1.5) | View own calendar, mark bookings complete, request time off |

---

## 4. System Architecture

```mermaid
flowchart LR
  subgraph Client
    C[Customer browser - mobile first]
    A[Admin browser]
  end

  subgraph Vercel["Next.js app (Vercel)"]
    P[Public pages - SSR/ISR]
    BK[Booking API / Server Actions]
    AD[Admin pages - auth protected]
    CRON[Cron routes - reminders, hold expiry]
  end

  subgraph Supabase
    DB[(Postgres)]
    AUTH[Auth - admin users]
    ST[(Storage - gallery + inspiration uploads)]
  end

  subgraph External
    EM[Email provider - Resend]
    TURN[Cloudflare Turnstile]
    IG[Instagram Graph API]
    PAY[PayMongo / Xendit - v2]
  end

  C --> P
  C --> BK
  A --> AD
  BK --> DB
  BK --> ST
  BK --> EM
  BK --> TURN
  AD --> AUTH
  AD --> DB
  CRON --> DB
  CRON --> EM
  IG -. gallery sync .-> ST
  IG -. metadata .-> DB
  BK -. deposits v2 .-> PAY
```

### Design principles
1. **Server is the source of truth.** The browser never decides availability or price; it asks the server.
2. **The database prevents double-booking**, not just application code (see section 6.3).
3. **Public reads are cacheable.** Services, techs, and gallery change rarely, so use ISR with on-demand revalidation when the admin edits.
4. **Gallery source is pluggable.** Manual upload today, Instagram sync later, with no schema change.
5. **All times are stored in UTC (`timestamptz`) and interpreted in `Asia/Manila`.**

---

## 5. Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js (App Router) + TypeScript** | Matches existing workflow; SSR/ISR for the landing page; route handlers and server actions for the API |
| Styling | Tailwind CSS (tokens from Jericho's UI design) | Easy to translate the Figma/design system into tokens |
| Database | **Supabase Postgres** | Relational data fits bookings; exclusion constraints; row-level security |
| Auth | Supabase Auth (email + password / magic link) for admins | No custom auth code |
| File storage | Supabase Storage | Gallery and inspiration uploads with signed URLs |
| Validation | Zod | Shared schemas between client and server |
| ORM / queries | Drizzle ORM (or Supabase client + SQL migrations) | Typed queries, versioned migrations |
| Email | Resend + React Email templates | Simple, reliable |
| Bot protection | Cloudflare Turnstile + rate limiting | Public booking form is a spam target |
| Hosting | Vercel (app) + Supabase (data) | Low ops overhead |
| Jobs | Vercel Cron hitting protected route handlers | Reminders and expiring pending holds |
| Payments (v2) | PayMongo or Xendit (GCash) | Common PH options |
| Monitoring | Vercel logs + Sentry (free tier) | Catch booking failures |

---

## 6. Core Domain Design

### 6.1 Data model

```sql
-- Staff
technicians (
  id uuid pk, name text, title text, bio text, photo_url text,
  is_active bool, sort_order int
)

-- Catalog
services (
  id uuid pk, name text, category text,        -- 'set' | 'pedicure' | 'removal' | 'addon'
  description text, default_duration_min int,
  base_price numeric null,                     -- null = quote only
  is_addon bool, requires_quote bool, is_active bool, sort_order int
)

technician_services (
  technician_id fk, service_id fk,
  price_override numeric null, duration_override_min int null,
  primary key (technician_id, service_id)
)

-- Schedules
working_hours (
  id uuid pk, technician_id fk, weekday int,   -- 0-6
  start_time time, end_time time
)

time_off (
  id uuid pk, technician_id fk,
  starts_at timestamptz, ends_at timestamptz, reason text
)

-- Customers & bookings
customers (
  id uuid pk, full_name text, phone text, email text, ig_handle text null,
  created_at timestamptz
)

bookings (
  id uuid pk, reference_code text unique,      -- e.g. CBP-7K2M9X
  technician_id fk, customer_id fk,
  starts_at timestamptz, ends_at timestamptz,  -- ends_at includes buffer
  status text,                                 -- pending | confirmed | declined | cancelled | completed | no_show
  needs_quote bool, estimated_price numeric, final_price numeric null,
  customer_notes text, admin_notes text,
  hold_expires_at timestamptz null,
  manage_token_hash text,                      -- for guest view/cancel links
  created_at timestamptz, updated_at timestamptz
)

booking_items (
  id uuid pk, booking_id fk, service_id fk,
  unit_price numeric, duration_min int
)

inspiration_uploads (
  id uuid pk, booking_id fk null, storage_path text,
  mime_type text, size_bytes int, created_at timestamptz
)

-- Content
gallery_items (
  id uuid pk, image_url text, thumb_url text, caption text,
  tags text[], technician_id fk null,
  source text,                                 -- 'manual' | 'instagram'
  source_id text null,                         -- IG media id, for dedupe
  is_published bool, sort_order int, created_at timestamptz
)

-- Config
settings (
  key text pk, value jsonb                     -- slot_interval_min, buffer_min, min_lead_hours,
)                                              -- max_advance_days, cancel_window_hours, hold_hours
```

**Admin identity** lives in Supabase Auth plus an `admin_profiles(user_id, role, technician_id null)` table.

### 6.2 Booking lifecycle

```mermaid
stateDiagram-v2
  [*] --> pending: customer submits
  pending --> confirmed: admin approves
  pending --> declined: admin declines
  pending --> cancelled: customer cancels / hold expires
  confirmed --> cancelled: customer or admin cancels
  confirmed --> completed: service done
  confirmed --> no_show: customer absent
```

- **Instant-confirm vs. approval:** make this a setting. Plain sets can auto-confirm; anything with `needs_quote = true` (custom designs, foreign removal needing review) stays `pending` until the owner quotes and approves.
- `pending` bookings **hold the slot** until `hold_expires_at` (default 24h, configurable), then a cron job releases them.

### 6.3 Preventing double-booking (critical)

Do not rely only on "check availability, then insert". Two customers can pass the check at the same instant. Enforce it in Postgres with an exclusion constraint:

```sql
create extension if not exists btree_gist;

alter table bookings add constraint no_overlapping_bookings
  exclude using gist (
    technician_id with =,
    tstzrange(starts_at, ends_at) with &&
  ) where (status in ('pending', 'confirmed'));
```

If the insert violates the constraint, the API returns `409 SLOT_TAKEN` and the UI asks the customer to pick another time.

### 6.4 Availability algorithm

Input: `technician_id`, `date`, `total_duration_min` (sum of selected services).

1. Load `working_hours` for that weekday, converted to `Asia/Manila` for that date.
2. Subtract `time_off` ranges that overlap the day.
3. Subtract existing `pending` and `confirmed` bookings (their `starts_at..ends_at` already include buffer).
4. In each remaining free window, generate start times every `slot_interval_min`, keeping only those where `start + total_duration + buffer <= window_end`.
5. Drop starts earlier than `now + min_lead_hours` and dates beyond `max_advance_days`.

This is a **pure function** (`lib/booking/availability.ts`) with unit tests. The API route is a thin wrapper around it.

### 6.5 Pricing logic

- `unit_price` = `technician_services.price_override` if set, else `services.base_price`.
- `estimated_price` = sum of `booking_items`.
- If any item has `requires_quote`, or the customer attached inspiration photos for a custom design, set `needs_quote = true` and label the price as **"starting at"**.
- The admin sets `final_price` after review. The customer is emailed the confirmed price.
- The pricing function is server-side only; the UI displays what the API returns.

---

## 7. API Design

Implemented as Next.js route handlers (REST-style). Server actions can wrap the admin mutations.

### Public

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/catalog` | Technicians, services, add-ons (cached, revalidated on admin edit) |
| GET | `/api/gallery?tag=&cursor=` | Published gallery items, paginated |
| GET | `/api/availability?technicianId=&date=&serviceIds=` | Free start times for a day |
| GET | `/api/availability/month?technicianId=&month=&duration=` | Which days have any slot (powers the calendar) |
| POST | `/api/uploads/sign` | Signed upload URL for inspiration photos (type and size validated) |
| POST | `/api/bookings` | Create booking (Turnstile verified, rate limited) |
| GET | `/api/bookings/:ref?token=` | View booking via manage link |
| POST | `/api/bookings/:ref/cancel?token=` | Customer cancellation (respects cancel window) |
| POST | `/api/inquiries` | Custom design quote request without a time slot (optional) |

### Admin (auth required, role checked)

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/admin/bookings?from=&to=&status=&technicianId=` | Calendar and list data |
| PATCH | `/api/admin/bookings/:id` | Confirm, decline, reschedule, set `final_price`, notes, status |
| POST | `/api/admin/bookings` | Manual booking (walk-ins, DM bookings) |
| CRUD | `/api/admin/technicians`, `/services`, `/technician-services` | Catalog management |
| CRUD | `/api/admin/working-hours`, `/time-off` | Schedule management |
| CRUD | `/api/admin/gallery` | Upload, publish, reorder, tag |
| GET/PUT | `/api/admin/settings` | Slot interval, buffers, policies |
| POST | `/api/admin/gallery/sync-instagram` | Trigger IG import (v2) |

### Cron (secret header)

| Route | Schedule | Purpose |
|---|---|---|
| `/api/cron/expire-holds` | every 15 min | Cancel stale `pending` bookings |
| `/api/cron/reminders` | hourly | Send reminders 24h before |

### Error contract
Consistent JSON: `{ "error": { "code": "SLOT_TAKEN", "message": "..." } }` with codes like `VALIDATION_FAILED`, `SLOT_TAKEN`, `OUTSIDE_HOURS`, `LEAD_TIME`, `RATE_LIMITED`, `UNAUTHORIZED`.

---

## 8. Booking Flow (customer)

```mermaid
sequenceDiagram
  participant U as Customer
  participant W as Web app
  participant API as API
  participant DB as Postgres
  participant M as Email

  U->>W: Choose tech + services (+ removal add-on)
  W->>API: GET /availability/month
  API->>DB: working hours, time off, bookings
  API-->>W: days with slots
  U->>W: Pick a date
  W->>API: GET /availability (date)
  API-->>W: start times
  U->>W: Pick time, enter details, upload inspiration
  W->>API: POST /uploads/sign (per photo)
  W->>API: POST /bookings (+ Turnstile token)
  API->>DB: insert (exclusion constraint guards overlap)
  alt slot taken
    DB-->>API: constraint violation
    API-->>W: 409 SLOT_TAKEN
  else success
    API-->>W: reference code + manage link
    API->>M: confirmation to customer, alert to owner
  end
```

---

## 9. Admin Dashboard Modules

1. **Calendar:** day/week view, filter by nailtech, color-coded by status
2. **Booking inbox:** pending bookings first, with inspiration photos, quote field, and approve/decline actions
3. **Catalog:** technicians, services, add-ons, per-tech price overrides
4. **Schedules:** weekly hours per tech, time off and blocked dates
5. **Gallery:** upload, tag, reorder, publish or unpublish
6. **Settings:** slot interval, buffer, lead time, cancellation window, hold duration, instant-confirm toggle
7. **(v2) Instagram sync:** connect account, review imported posts before publishing

---

## 10. Gallery & Instagram Ingestion

Jericho plans to write an Instagram script. This design keeps it isolated from the rest of the system.

### Architecture

```
scripts/ingest-instagram/        # standalone, runs locally or as a job
lib/gallery/
  sources/
    types.ts                     # interface GallerySource { fetchNew(): Promise<IncomingMedia[]> }
    manual.ts                    # admin uploads
    instagram-api.ts             # official API implementation (preferred)
    instagram-import.ts          # one-off seed from a script or data export
  pipeline.ts                    # download -> resize -> upload -> dedupe -> insert unpublished
```

### Pipeline
1. A source returns `IncomingMedia { sourceId, imageUrl, caption, postedAt, permalink }`.
2. **Dedupe** on `(source, source_id)`.
3. **Download and re-host** the image in Supabase Storage. Never hotlink Instagram CDN URLs; they expire and break.
4. Generate a thumbnail and optimized sizes (WebP).
5. Insert into `gallery_items` as `is_published = false`.
6. The owner reviews in the admin gallery, adds tags, and publishes.

### Guidance on the data source
- **Preferred:** the official Instagram API, authorized by the client's own Business/Creator account. This is stable and consented.
- **Seed script:** acceptable for a one-time import of the client's own portfolio *with their permission*, but not as a live dependency. Scraping conflicts with Instagram's terms, is rate-limited and fragile, and can break at any time.
- **Fallback:** manual upload in the admin panel. The site must work fully without any Instagram integration.
- Photos of customers' hands are still the client's content; confirm the client is fine with reuse on the website.

---

## 11. Notifications

| Event | To | Channel (v1) |
|---|---|---|
| Booking received (pending) | Customer + Owner | Email |
| Booking confirmed / declined / rescheduled | Customer | Email |
| Quote ready (final price set) | Customer | Email |
| Reminder 24h before | Customer | Email |
| Cancellation | Owner + Customer | Email |

**v1.5 option:** SMS through a PH provider, since email open rates for salon customers tend to be low. Messenger/IG DM automation depends on Meta API access and is out of scope for v1.

All templates live in `emails/` as React Email components.

---

## 12. Security & Abuse Prevention

- **Row-level security** on all tables. The public never touches the DB directly; bookings are created through server routes using a service-role key kept server-side only.
- **Admin routes** protected by middleware and a role check on every handler (do not trust UI hiding).
- **Rate limiting** on booking, availability, and upload endpoints (IP-based; Upstash Redis or Vercel's built-in).
- **Turnstile** and a honeypot field on the booking form.
- **Uploads:** allow only `image/jpeg|png|webp|heic`, max about 10 MB, max 5 per booking, signed URLs, randomized storage paths, and private bucket for inspiration photos (served via signed URL to admins only).
- **Guest manage links:** random token, stored hashed, with expiry.
- **PII minimization:** store only name, phone, email, and optional IG handle. Include a short privacy notice (Philippine Data Privacy Act considerations).
- **Secrets** only in environment variables; never committed.

---

## 13. Performance & SEO

- Landing page statically generated with ISR and on-demand revalidation on admin edits
- Images through `next/image` with WebP and responsive sizes; lazy-load the gallery
- Target Lighthouse mobile score of 90 or higher
- Metadata and Open Graph image carried over from the Carrd page (the IG link preview should still look good)
- `LocalBusiness` JSON-LD structured data
- Redirect plan: keep the Carrd URL live, or point the Instagram bio to the new domain and remove Carrd after launch

---

## 14. Environments & Deployment

| Env | App | DB |
|---|---|---|
| Local | `next dev` | Supabase local (CLI) or a dev project |
| Preview | Vercel preview per PR | Staging Supabase project |
| Production | Vercel | Production Supabase project |

**Environment variables (names only)**
```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
RESEND_API_KEY
TURNSTILE_SITE_KEY / TURNSTILE_SECRET_KEY
CRON_SECRET
APP_TIMEZONE=Asia/Manila
INSTAGRAM_APP_ID / INSTAGRAM_APP_SECRET   # v2
PAYMONGO_SECRET_KEY                        # v2
```

---

## 15. Suggested Repository Structure

```
cured-by-pat/
├─ app/
│  ├─ (public)/
│  │  ├─ page.tsx                 # landing
│  │  ├─ book/                    # booking flow
│  │  └─ booking/[ref]/           # manage booking
│  ├─ admin/                      # dashboard (auth protected)
│  └─ api/                        # route handlers
├─ lib/
│  ├─ booking/                    # availability.ts, pricing.ts, rules.ts (pure + tested)
│  ├─ gallery/                    # sources + pipeline
│  ├─ db/                         # schema, queries, migrations
│  ├─ email/
│  └─ validation/                 # zod schemas
├─ components/                    # UI (from Jericho's design system)
├─ emails/                        # React Email templates
├─ scripts/
│  └─ ingest-instagram/
├─ supabase/migrations/
├─ tests/
└─ plan.md
```

---

## 16. UI Handoff Contract

Since the UI is designed first, here is what each screen needs from the backend so the design stays buildable.

| Screen | Data it needs | Actions |
|---|---|---|
| Landing: nailtechs | name, title, photo, specialties, starting price | "Book with [name]" deep link (`/book?tech=`) |
| Landing: pricing | services by category, base prices, removal rates, notes | none |
| Landing: gallery | image, thumb, caption, tags | filter by tag, open lightbox |
| Booking step 1 | techs, services, add-ons (with price and duration) | select tech, services, removal add-on |
| Booking step 2 | month availability, day time slots | pick date and time |
| Booking step 3 | form fields: name, phone, email, IG handle (optional), notes, photo upload | submit, show validation errors |
| Booking confirmation | reference code, summary, estimated price, status | add to calendar, copy manage link |
| Manage booking | booking details, status | cancel (if within policy) |
| Admin calendar | bookings by tech and day | open, confirm, decline, reschedule |
| Admin booking detail | customer info, items, photos, quote | set final price, notes, status |

**States the UI should design for:** loading, empty (no slots on a day), `SLOT_TAKEN` conflict, upload failure, pending-approval confirmation, expired hold, and outside the cancellation window.

---

## 17. Testing Strategy

- **Unit:** availability algorithm (edge cases: day boundaries, back-to-back bookings, buffers, time off, DST-free but timezone-aware), pricing, cancellation-window rules
- **Integration:** booking API against a test database, including a concurrent-insert test to prove the exclusion constraint works
- **E2E (Playwright):** full booking flow on a mobile viewport; admin approves a pending booking
- **Manual UAT:** the salon staff run real scenarios (removal plus set, custom design quote, walk-in entered by admin)

---

## 18. Milestones

| Phase | Deliverable |
|---|---|
| **0. Discovery** | Confirm open questions (section 19), gather brand assets and real service durations |
| **1. UI design** | Jericho's design system and screens (landing, booking, admin) |
| **2. Foundation** | Repo, Supabase schema and migrations, seed data from the Carrd content, auth |
| **3. Public site** | Landing page wired to the catalog and gallery, ISR and SEO |
| **4. Booking engine** | Availability function, booking API, exclusion constraint, uploads, emails |
| **5. Admin** | Calendar, booking inbox, catalog, schedules, gallery, settings |
| **6. Hardening** | Rate limiting, Turnstile, RLS review, tests, performance pass |
| **7. Launch** | Domain, redirect from Carrd, update IG bio, staff walkthrough |
| **8. v2** | Deposits (GCash), Instagram sync, SMS reminders, tech logins |

---

## 19. Open Questions for the Client

1. How are bookings handled today (DMs, Messenger, another tool)?
2. Typical duration per service (plain set, BIAB, soft gel, pedicure, removal)? Is there a buffer between clients?
3. Should plain sets auto-confirm, or does the owner approve every booking?
4. Do they want a **deposit** and a no-show or cancellation policy enforced by the system?
5. Do techs have fixed weekly hours, and who maintains time off?
6. Is the Instagram a Business/Creator account, and will they authorize API access?
7. Do they sell products (retail items) that need listing, or only services? (The brief mentions products; the current Carrd has none.)
8. Do they own a domain, and who should own the Vercel and Supabase accounts?
9. Preferred contact channel for confirmations: email, SMS, or Messenger?

---

## 20. Risks

| Risk | Mitigation |
|---|---|
| Double-booking from concurrent requests | DB exclusion constraint plus tests |
| Custom-design pricing disputes | `needs_quote` flow, explicit "starting at" labeling, quote confirmed by email |
| No-shows | Reminders, optional deposit (v2), cancellation window |
| Spam or fake bookings | Turnstile, rate limits, pending-approval mode |
| Instagram access breaks or violates terms | Pluggable sources; official API preferred; manual upload always works |
| Owner finds admin hard to use | Keep v1 admin small; walkthrough and short guide at launch |
| Scope creep (products, loyalty, shop) | Defer to v2; product catalog stays display-only unless confirmed |