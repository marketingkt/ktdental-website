# KT Dental website

Rebuild of https://ktdental.com.vn: Next.js 15 (App Router) + Sanity CMS, deployed on Vercel.
English only. Read **CLAUDE.md** for architecture, content and compliance rules.

## Setup
```bash
npm install
cp .env.example .env.local   # fill in what you have; the site runs without Sanity using the local seed
npm run dev                  # http://localhost:3000
npm run studio               # Sanity Studio, http://localhost:3333
```

## Going live (one-time)
1. **Sanity:** create a project at https://www.sanity.io/manage, set `NEXT_PUBLIC_SANITY_PROJECT_ID`.
   Add `http://localhost:3333` and the Studio URL as CORS origins. Import the old-site content:
   `npm run seed:import`. Deploy the Studio: `npm run studio:deploy`.
2. **Vercel:** import the GitHub repo, add the variables from `.env.example`.
3. **Revalidation:** Sanity → API → Webhooks → `https://<domain>/api/revalidate`, secret = `SANITY_REVALIDATE_SECRET`.
4. **Booking emails:** create a Resend API key and verify the sending domain.
5. **Google Sheet:** follow `docs/google-sheet-webhook.md`.
6. **GA4:** set `NEXT_PUBLIC_GA4_ID`; mark `generate_lead`, `click_call`, `click_whatsapp` as key events.
   Meta Pixel ID from the old site is prefilled in `.env.example`.
7. Point the domain to Vercel. Old URLs 301 to the new ones (see `src/lib/redirects.ts`).
   Submit `https://ktdental.com.vn/sitemap.xml` in Google Search Console.
