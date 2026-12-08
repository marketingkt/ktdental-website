# KT Dental website – working rules

Rebuild of https://ktdental.com.vn for **KT Dental Centre™** (Ho Chi Minh City), an
Australian-standard clinic in cooperation with **TCare Dental Centre®** (Sydney).
Audience: Australian and international patients. **English only (en-AU).** No i18n, no next-intl.

## Stack
- Next.js 15 App Router, TypeScript (strict), Tailwind CSS v4, shadcn/ui conventions (`components.json`)
- Sanity CMS (Studio runs separately: `npm run studio`, deploy with `npm run studio:deploy`)
- Deploy: Vercel. Node 20+.

## Commands
| Command | What |
|---|---|
| `npm run dev` | Dev server (also rebuilds the seed JSON) |
| `npm run build` | Production build. **Run after every page/feature.** |
| `npm run lint` | ESLint. **Run after every page/feature.** |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run studio` | Sanity Studio on localhost:3333 |
| `npm run seed:import` | Import `src/content/seed/dataset.ndjson` into the Sanity `production` dataset |

## Content rules (most important)
1. **All content lives in Sanity.** Pages, services, doctors, prices, FAQs, before/after cases,
   posts and site settings (phones, WhatsApp, address, hours, licence) are Sanity documents.
   Never hard-code marketing copy in components. UI labels (buttons, form labels) are fine.
2. **Copy content verbatim from the old site.** Do not write new marketing copy. If something is
   missing, leave the field empty and ask the clinic.
3. **Medical advertising compliance (Vietnam + AHPRA, Australia):**
   - Never promise results ("100%", "guaranteed", "permanent", "pain-free").
   - Never say "best", "number one", "leading", "top" without written proof on file.
   - Statistics and awards ("50,000 patients", "Top 5 Neodent", "1/3 of the cost", "over a decade")
     are `claim` objects. They render only when `verified` (Evidence on file) is ticked.
   - No patient testimonials about clinical outcomes.
   - Before/after cases render only when `consent` is ticked, always with the risk/variation note.
4. When Sanity is not configured (`NEXT_PUBLIC_SANITY_PROJECT_ID` empty), the site renders the
   local seed (`src/content/seed`), so builds and previews work without credentials.

## Architecture
```
sanity.config.ts / sanity.cli.ts   Studio config (not imported by the Next app)
src/sanity/schemaTypes/            Schemas: documents/, objects/, sections/ (page builder)
src/sanity/queries.ts              GROQ projections → shapes in src/sanity/types.ts
src/sanity/fetch.ts                Data access. Sanity if configured, else seed. Tag "sanity" for revalidation
src/content/seed/                  dataset.ndjson (verbatim old-site content) + fallbacks
src/config/site.ts                 Fallback contact details + main nav. Sanity Site settings override these
src/components/sections/           One component per page-builder section + <Sections> renderer
src/components/layout/             Header, Footer, FloatingBar (mobile bottom bar: Call · WhatsApp · Book)
src/lib/seo.ts                     buildMetadata() + JSON-LD builders (Dentist, MedicalProcedure, FAQPage, Physician, BlogPosting, BreadcrumbList)
src/lib/redirects.ts + middleware  301s from old WordPress URLs, one hop, trailing slash stripped
src/lib/analytics.ts               GA4 + Meta Pixel conversion events
src/app/api/book                   Booking form endpoint → Resend email + Google Sheet webhook
src/app/api/revalidate             Sanity webhook → revalidateTag("sanity")
```

### Routes
`/` home · `/treatments` · `/treatments/[slug]` (service, MedicalProcedure) · `/dental-tourism-vietnam`,
`/results`, `/contact`, policy pages → `/[slug]` (page builder) · `/dentists`, `/dentists/[slug]` (Physician) ·
`/blog`, `/blog/page/[n]`, `/blog/[slug]` · `/book`, `/book/thank-you` (noindex).

### Adding a page
Create a `page` document in Sanity with a slug; it is served at `/<slug>` and added to the sitemap.
Only add a code route when the page needs a different layout.

### Adding a section type
1. Schema in `src/sanity/schemaTypes/sections/index.ts` (add to `sectionTypes`).
2. Type in `src/sanity/types.ts` → `Section` union. 3. Fields in the `sections` projection in `queries.ts`.
4. Component in `src/components/sections/` + case in `sections.tsx`.

## SEO checklist for every page
- `generateMetadata` via `buildMetadata()` (title, description, canonical, OG, Twitter). Editors override in the SEO tab.
- Exactly one `<h1>` (hero heading or `PageHeader`).
- Visible breadcrumbs + BreadcrumbList JSON-LD on inner pages.
- Relevant JSON-LD: services → MedicalProcedure; FAQ sections → FAQPage (automatic); doctors → Physician; Dentist is in the site layout.
- Images via `SanityImage` (next/image, AVIF/WebP, `sizes` set). Hero image gets `priority`.
- Add any new old-site URL to `src/lib/redirects.ts`.

## Design
Palette (Tailwind tokens in `globals.css`): ink `#16191D`, graphite `#4A4F57`, champagne `#D5C1A9`
(borders/accents/text on dark only, never text on white), sand `#F3ECE3`, ivory `#FAF7F2` (page bg),
bronze `#7A5C3C` (links/prices), teal `#1F4E4A` (medical accent), WhatsApp `#25D366` (ink text only).
Fonts: Playfair Display (headings), Inter (body), via next/font. Body ≥ 17px. Mobile-first: ~80% of
visitors are on phones; the bottom bar must never cover content (footer has bottom padding).

## Performance (Lighthouse ≥ 90 on all four)
- Server Components by default; `"use client"` only for interactivity (form, mobile menu, click tracker).
- GA4/Pixel load `afterInteractive`; maps/YouTube iframes are lazy; FAQ uses native `<details>`.
- Keep first-load JS small: `zod/mini` for validation, no heavy client libraries.

## Analytics events
| Action | GA4 | Meta Pixel |
|---|---|---|
| Booking form submitted | `generate_lead` | `Lead` |
| Phone link clicked | `click_call` | `Contact {method: phone}` |
| WhatsApp link clicked | `click_whatsapp` | `Contact {method: whatsapp}` |

Phone/WhatsApp clicks are tracked by one delegated listener (any `tel:` or `wa.me` link, incl. CMS text).
Add `data-track-location="..."` to say where the click happened.

## Git workflow
- One branch + one PR per page or feature. Run `npm run build` and `npm run lint` before pushing and
  report the results in the PR.
- Never commit `.env*` files (only `.env.example`).

## Open items to confirm with the clinic
- Phone: **+61 2 8766 6697 is the only contact number** (confirmed by the clinic 2026-12-08). Never show (02) 8766 6698 or (028) 5559 9968. WhatsApp link wa.me/message/AETJQKYOMKDRG1 still to confirm.
- Evidence for "Top 5 Neodent implant users", "Over 50,000 patients", "1/3 of the cost compared to Australia", "Over a decade of clinical experience" (the implant page also says "Since 2024").
- Patient consent for each before/after case.
- Official logo SVG (placeholder wordmark in `src/components/logo.tsx` and `public/logo-kt-dental.svg`).
