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
Sanity project: **ktdental.com.vn**, id `u934j81h`, dataset `production`.

1. **Vercel:** import the GitHub repo (framework Next.js, defaults are fine). Leave
   `NEXT_PUBLIC_SANITY_PROJECT_ID` empty for now: the site renders the imported old-site content from
   the repo, so previews work immediately. Add `NEXT_PUBLIC_META_PIXEL_ID=698113362824477`.
2. **Sanity token:** sanity.io/manage → project → API → Tokens → Add token, permission **Editor**.
   Save it in GitHub → repo Settings → Secrets and variables → Actions → New secret `SANITY_AUTH_TOKEN`.
3. **Import content + deploy Studio:** GitHub → Actions → "Sanity: import content / deploy Studio" → Run workflow.
   Studio is then at https://ktdental.sanity.studio. In sanity.io/manage → API → CORS origins, add the
   Vercel domain(s).
4. **Switch the site to Sanity:** in Vercel set `NEXT_PUBLIC_SANITY_PROJECT_ID=u934j81h` and
   `NEXT_PUBLIC_SANITY_DATASET=production`, then redeploy.
5. **Instant updates:** Sanity → API → Webhooks → `https://<domain>/api/revalidate`, secret = `SANITY_REVALIDATE_SECRET`
   (same value in Vercel).
6. **Booking emails:** Resend API key (`RESEND_API_KEY`), verify the sending domain.
7. **Google Sheet:** follow `docs/google-sheet-webhook.md`.
8. **GA4:** set `NEXT_PUBLIC_GA4_ID`; mark `generate_lead`, `click_call`, `click_whatsapp` as key events.
9. Point the domain to Vercel. Old URLs 301 to the new ones (see `src/lib/redirects.ts`).
   Submit `https://ktdental.com.vn/sitemap.xml` in Google Search Console.
