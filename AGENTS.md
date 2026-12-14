# AGENTS.md

Instructions for AI coding agents working on the **Cured by Pat** landing page.
Read this file fully before making any change. Also read `implementation_plan.md` (what to build and in what order) and `DESIGN.md` (how it must look).

---

## 1. Project summary

- **What:** a fast, mobile-first landing page for Cured by Pat, a nail salon. It replaces a Carrd.co price list.
- **Scope now:** landing page only. **No** booking engine, admin, login, database, payments, or accounts. Do not build or scaffold them.
- **Sections:** header, hero, nailtechs, pricing, removal, gallery with lightbox, custom designs, notes, FAQ, final CTA, footer.
- **Most visitors arrive from Instagram on a phone.** Design and test mobile first, including the Instagram in-app browser.

## 2. Stack (fixed)

- Next.js (App Router) + TypeScript (`strict: true`) + Tailwind CSS
- Static generation on Vercel. **Do not** set `output: 'export'` (it disables `next/image` optimization).
- `next/font` for fonts, `next/image` for images, `lucide-react` for icons
- `@vercel/analytics` for pageviews
- Dev only: `sharp`, `prettier`, `prettier-plugin-tailwindcss`, `eslint`, `typescript`

**Do not add any other dependency without asking.** No UI component libraries, no animation libraries, no CSS-in-JS.

## 3. Commands

```bash
npm install
npm run dev          # local dev server
npm run lint
npm run typecheck    # tsc --noEmit
npm run format       # prettier --write .
npm run build        # production build
node scripts/optimize-images.mjs   # convert images to WebP + thumbs
```

Run `npm run lint && npm run typecheck` after every task. Run `npm run build` at the end of each phase.

## 4. Project structure

```
app/            layout.tsx, page.tsx, globals.css, metadata files
components/     layout/ (Header, MobileMenu, Footer)
                sections/ (Hero, Technicians, Pricing, Removal, Gallery, ...)
                ui/ (BookingButton, SectionHeading, TechnicianCard, Lightbox, ...)
content/        site.ts, technicians.ts, services.ts, removal.ts, gallery.ts, faq.ts, notes.ts
lib/            types.ts, format.ts, jsonld.ts
public/         brand/, technicians/, gallery/
scripts/        optimize-images.mjs
```

Keep to this structure. Put new files where they belong rather than inventing new top-level folders.

## 5. Hard rules

### Content

- **All copy and prices live in `content/*.ts`.** Never hardcode them in components.
- **Never rewrite, "improve", or paraphrase the client's wording.** Use the Carrd copy verbatim. If copy seems wrong, flag it and ask.
- Format prices only through `formatPeso()` in `lib/format.ts`.
- Do not invent services, prices, technicians, testimonials, addresses, phone numbers, or social handles. Leave a clearly marked placeholder instead.

### Design

- `DESIGN.md` is the source of truth for colors, fonts, spacing, radius, and component styles. **Never invent design values.** Use the CSS variables and Tailwind theme tokens, not raw hex colors or arbitrary pixel values.
- Fonts: a thin script font for display headings only (large sizes) and a clean sans for everything else, including prices and buttons. The exact families are set in `DESIGN.md`.
- Mobile first. Verify at 320, 375, 768, 1024, and 1440px. No horizontal overflow.

### Code

- Server components by default. Add `"use client"` only when interaction requires it (`MobileMenu`, `Lightbox`, click tracking).
- Use `next/image` for every content image with explicit sizing and a correct `sizes`. Only the hero image gets `priority`. Never use a raw `<img>` for content.
- Only `BookingButton` may read `bookingChannel` from `content/site.ts`. Every "Book now" and "Book with [name]" button must use `BookingButton`.
- Use native `<dialog>` for the lightbox and native `<details>` for the FAQ.
- Respect `prefers-reduced-motion`. Keep animation to CSS.
- TypeScript: no `any`, no `@ts-ignore`. Fix the type instead.

### Accessibility and SEO

- Semantic landmarks, one `<h1>`, descending heading order, descriptive `alt` text (describe the nails, not "image 1").
- Visible focus states, tap targets of at least 44px, text contrast of at least 4.5:1.
- Metadata, Open Graph image (1200×630), and `LocalBusiness` JSON-LD as described in `implementation_plan.md`. Omit address and phone unless provided.

### Images

- Run all images through `scripts/optimize-images.mjs` (WebP, metadata stripped, thumbs generated). Gallery files should be under about 250 KB.
- Never commit original unoptimized images or anything in `scripts/input/`.

### Security and privacy

- Never commit secrets, API keys, or `.env` files. Only use `NEXT_PUBLIC_` variables for values that are safe to expose.
- Strip EXIF and location data from every image.
- Do not add third-party scripts or trackers beyond the analytics listed above.

## 6. Git and commit policy

**Commit as often as possible.** The goal is a rich, granular history that also keeps GitHub activity high. After every small, finished unit of work, commit immediately. Do not batch unrelated work into one commit and do not wait until a phase ends.

### What counts as a unit (commit each separately)

- One component created or changed
- One content file created or edited
- One style or token change
- One bug fix or accessibility fix
- One config change (a script, a TypeScript setting, a lint rule)
- One image batch added
- One documentation edit

A typical phase should produce **many** commits, not one. When in doubt, split further.

### Format

Use Conventional Commits, short and specific:

```
feat(hero): add hero section layout
feat(technicians): add TechnicianCard component
content(technicians): seed Miss Pat and Miss Aly
style(tokens): add script and sans font variables
fix(lightbox): return focus to thumbnail on close
chore(images): add optimize-images script
docs: update DESIGN.md color tokens
```

Types: `feat`, `fix`, `style`, `content`, `refactor`, `perf`, `a11y`, `chore`, `docs`, `test`.

### Rules

- Each commit must be a real change that leaves the project working: `npm run lint && npm run typecheck` should pass before you commit.
- **Do not** create empty commits, whitespace-only commits, or meaningless edits just to raise the count. Making real changes small enough to commit separately is the way to get a high count.
- **Do not** squash, rebase published history, amend pushed commits, or force-push.
- Push after every few commits and always at the end of a phase.
- Work directly on `main`, or on short-lived branches merged with a **merge commit or rebase merge, never squash merge** (squashing collapses many commits into one).
- Commit author name and email must match the GitHub account (`git config user.name` / `user.email`), or the commits will not show in the activity graph.

## 7. Safe to run without asking

Install the dependencies listed above, `lint`, `typecheck`, `format`, `build`, `dev`, the image optimization script, and all normal `git add`, `git commit`, `git push` on this repo.

**Ask first** before: deleting files outside the repo, changing git remotes, force-pushing, adding a dependency, changing the framework or rendering mode, or touching anything related to a booking system or backend.

## 8. Workflow

1. Read `implementation_plan.md` and find the current phase.
2. Do one task at a time, in the order listed.
3. Lint, typecheck, and commit after each task.
4. At each phase checkpoint, run `npm run build` and confirm the checkpoint criteria before starting the next phase.
5. If something is ambiguous, missing from the design, or conflicts with this file, **stop and ask** instead of guessing.

## 9. Definition of done (per section)

- [ ] Matches `DESIGN.md` and the UI design at 375, 768, and 1280px
- [ ] All text and prices come from `content/`
- [ ] Uses `BookingButton` for every booking action
- [ ] Keyboard and screen-reader friendly
- [ ] `lint`, `typecheck`, and `build` pass
- [ ] Committed in small, separate commits

## 10. Open items (do not guess)

- Final `bookingChannel` (Instagram DM, Messenger, or a link) is not confirmed. Use the placeholder in `content/site.ts`.
- Logo, technician photos, social handles, domain, and location are pending from the client. Use placeholders.
- The booking system and admin are deferred. Do not build them.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
