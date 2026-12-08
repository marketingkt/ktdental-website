# Content import from the old site (ktdental.com.vn)

Snapshot taken **2026-12-08** from the live WordPress site (Elementor + Astra, NitroPack CDN):
rendered HTML of every URL in the sitemaps, plus `/wp-json/wp/v2/{pages,posts,media,smile_case,cover,categories}`.

Output: [`src/content/seed/dataset.ndjson`](../src/content/seed/dataset.ndjson), 43 documents in
`sanity dataset import` format, matching the schemas in `src/sanity/schemaTypes`.

```bash
# once a Sanity project exists
npx sanity dataset import src/content/seed/dataset.ndjson production --replace
```

Images are referenced as `_sanityAsset: "image@<original wp-content URL>"`, so the import
downloads them from the old site. **Import before the old site is switched off.** A full backup of all
301 media files and the HTML/API snapshot is in the project files under `old-site-backup/`.

## Rules applied

- Every visible string is copied verbatim. `scripts/wp-import/verify_seed.py` checks each string in the
  NDJSON against the snapshot. Result: everything matches except the 3 items below, which come
  from link targets or iframe attributes rather than visible text.
  - `siteSettings.phoneAustraliaAlt` = `(02)8766 6698`: target of the header "Call now" button (`tel:(02)8766%206698`).
  - Footer "Hotline: +61 2 8766 6697" links dialled `02855599968`. That Vietnam number is displayed verbatim as
    "(028) 5559 9968" in the contact page info box, so `siteSettings.phoneVietnam` uses that display form.
  - YouTube embed title "YouTube video player" (iframe attribute).
- Formatting-only changes: Facebook-style Unicode bold letters (𝐊𝐓 𝐃𝐞𝐧𝐭𝐚𝐥…) in "Note To Our Patients"
  turned into normal letters with bold formatting. `• ` bullets turned into list items. Two headings
  split across widgets were joined ("Why Choose Dental Implants at" + "KT Dental Centre™").
  Tracking params (`fbclid`, `gidzl`) removed from 2 outbound links. Links to old URLs rewritten to the new routes.
- Alt text: kept where the old site had it. For 68 images with empty alt, alt text was filled from the
  nearest heading/name (list in `src/content/seed/_report.json` → `altFilled`). This is the only text not on the old site.
- Standalone statistics are `claim` objects with `verified: false` (hidden until evidence is on file).
- All before/after cases have `consent: false`.

## What's in the dataset

| Type | Count | Notes |
|---|---|---|
| siteSettings | 1 | Address, phones, WhatsApp, email, TCare offices, licence, BRN, hours, socials, default SEO |
| page | 7 | home, dental-tourism-vietnam, results, contact, treatment-risks (noIndex, as on old site), note-to-our-patients, blog |
| service | 2 | dental-implants (full page); porcelain-veneers (title + images only, see below) |
| doctor | 4 | Name, photo, role text "KT Dental Centre™" |
| faq | 5 | The "FAQ – Patient Rights, Compliance & Safety" block |
| beforeAfterCase | 6 | One combined before/after image each |
| post | 17 | Full body as Portable Text (headings, lists, bold/italic, links, images, 1 YouTube). 12 Vietnamese posts have `language: "vi"` |
| category | 1 | Our Blog |

SEO title and description for each page/post come from the old Rank Math `<title>` and meta description.
Post `excerpt` = old meta description (the WP excerpts were auto-truncated).

## Gaps the clinic needs to fill (no content on the old site)

1. **Doctor bios.** The old home page opened bios in Elementor popups (IDs 4674, 4676, 4688, 4691) that are
   not public (REST returns 401, not in the page HTML even after rendering in a browser). Only names + photos imported.
2. **Porcelain T Veneers® page.** `/porcelain-t-veneers/` is linked from the menu but returns **404**.
   Seeded with title, card image and background only, `noIndex: true`.
3. **Prices.** The old site has no price list. `priceItem` is empty.
4. **Address inconsistency.** Contact page says "Suong Nguyet Anh Street, District 1"; footer says
   "No. 1 Suong Nguyet Anh Street, Ben Thanh Ward". siteSettings uses the footer version.
5. **Two unshown cases.** "Implant (Shane Dunn)" and "Implant-Judi" were published but not shown. Case titles contain patient first names.
6. **Google rating "5.0"** came from a static text, not a live widget.

## Claims to review (Vietnamese advertising rules)

Stored as `claim` (hidden until verified):
- "Over 50,000 patients seen and counting..." (home, implants, tourism)
- "Only 1/3 of the cost compared to Australia" (home, implants, tourism)
- "Google Rating – 5.0 rating" (home hero)
- "over 50,000 successful smile transformations", "1,000 stunning smile makeovers" (results; the whole paragraph is the intro of a statsSection, so it is hidden too)

Inside prose (kept verbatim, needs a decision before launch):
- "approximately one-third of the cost compared with Australia" (home)
- "With over a decade of clinical experience" (home, implants)
- "Extensive implant experience with thousands of cases completed" (implants)
- "Dental implants provide a permanent, reliable foundation" (implants + service excerpt)
- "Enjoy world-class dental care" (tourism CTA, every page with it)
- "Vietnam is a leading destination for international dental care", "for the first time in Vietnam", "For the first time, patients have the opportunity…" (tourism)
- "KT Dental™ is a globally trusted name" (results)
- "Top 5 Neodent® Implant Users" (home carousel + post; needs Neodent certificate)
- Vietnamese posts: "an toàn tuyệt đối", "sạch khuẩn tuyệt đối", "ngăn ngừa tuyệt đối nguy cơ lây nhiễm", "tính dự báo tuyệt đối", "công nghệ chính xác nhất, an toàn nhất", "tiên phong" (posts `buoc-tien-ai-dcarer-navigation-tai-kt-dental`, `mo-hinh-nha-khoa-theo-chuan-australia-tai-viet-nam`, `kt-dental-theo-chuan-australia`)

## Old URLs → new paths

All public URLs from `post-sitemap.xml`, `page-sitemap.xml`, `category-sitemap.xml` plus URLs found in links.
Wired in `src/lib/redirects.ts`.

| Old URL | New path | Status |
|---|---|---|
| `/` | `/` | same |
| `/dental-implant/` | `/treatments/dental-implants` | 301 |
| `/porcelain-t-veneers/` | `/treatments/porcelain-veneers` | 301 (was 404) |
| `/vietnam-dental-tourism/` | `/dental-tourism-vietnam` | 301 |
| `/results/` | `/results` | same |
| `/contact/` | `/contact` | same |
| `/treatment-risks/` | `/treatment-risks` | same (noindex page; needs a route for generic pages) |
| `/cover/note-to-our-patients/` | `/note-to-our-patients` | 301 (needs a route for generic pages) |
| `/our-blog/`, `/our-blog/page/2/`, `/category/our-blog/` (+ `/page/2/`) | `/blog` | 301 |
| `/author/tcare-web-admin/` | `/blog` | 301 |
| `/smile_case/*` (6 cases), `/catagory/implant/` | `/results` | 301 |
| `/home-page-2/`, `/demo/` | `/` | 301 |
| `/feed/`, `/comments/feed/` | `/blog` | 301 |
| `/sitemap_index.xml`, `/wp-sitemap.xml`, `/post-sitemap.xml`, `/page-sitemap.xml`, `/category-sitemap.xml` | `/sitemap.xml` | 301 |
| 17 posts at `/<slug>/` | `/blog/<slug>` | 301 |

The 17 post slugs:
`top-5-neodent-implant-users`, `kt-dental-joins-community-initiative-program-childrens-hospital`,
`kt-dental-love-for-every-child-community-program`, `kt-dental-bat-tay-im8-cong-huong-cong-nghe-ai-trong-dieu-tri-implant-chuyen-sau`,
`kt-dental-restore-confidence-beyond-treatment`, `australian-standard-dentistry-at-kt-dental`,
`mo-hinh-nha-khoa-theo-chuan-australia-tai-viet-nam`, `bao-24h-chuan-muc-australia-tai-kt-dental`,
`vtv-kt-dental-tieu-chuan-australia-tai-kt-dental`, `mo-hinh-phuc-hoi-nu-cuoi-tai-kt-dental`,
`buoc-tien-ai-dcarer-navigation-tai-kt-dental`, `nha-khoa-uy-tin`, `mo-hinh-nha-khoa-chuan-australia-tai-viet-nam`,
`kt-dental-theo-chuan-australia`, `mo-hinh-nha-khoa-chuan-australia`, `tai-tao-su-tu-tin`, `vov-ghi-nhan-la-chuan-nha-khoa-australia`.

## Notes for the page renderers

- Each page ends with a `bookingSection` (`anchorId: book`, heading "Consultation in Sydney. Treatment in Vietnam.").
  This was the form above the footer on every old page. All "Book …" buttons link to `#book`.
  Contact uses its own booking section ("Consult With Our Dental Team") instead.
- `statsSection`: hide the whole section, intro included, when no item is `verified`.
- The top-bar text "Consultation in Sydney – Now Available" is in `siteSettings.topBarText`; `hoursNote` is "Public Holidays: Closed" (contact page info box).
- The old floating buttons were WhatsApp (`wa.me/message/AETJQKYOMKDRG1`, "Chat via WhatsApp / Speak with KT Dental") and
  phone (`tel:+61287666697`, "Call KT Dental / Australia Support Line"). No Zalo or Messenger link existed on the old site.
- Old booking form fields: First Name, Last Name, Email, Phone number, Postcode, "What Treatment Are You Interested In?"
  (Single Implant / Full-mouth Implant / Vietnam Dental Tourism), "Anything Else We Can Help With?".

## Rebuilding the seed

```bash
python3 -I scripts/wp-import/build_seed.py <snapshot_dir> src/content/seed
python3 -I scripts/wp-import/verify_seed.py <snapshot_dir> src/content/seed/dataset.ndjson
```
Requires Python 3 with `beautifulsoup4` and `lxml`. The snapshot is `old-site-backup/ktdental-old-site-snapshot.tar.gz` in the project files.


> **Update 2026-12-08:** the clinic confirmed +61 2 8766 6697 is the only contact number. `phoneAustraliaAlt` and `phoneVietnam` were removed, and the contact page info box now shows +61 2 8766 6697.
