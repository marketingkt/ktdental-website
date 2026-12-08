/**
 * 301 redirects from the old WordPress URLs (ktdental.com.vn) to the new routes.
 * Source of truth for the old URLs: post-sitemap.xml and page-sitemap.xml on the
 * old site (checked 2026-12-08). /results/ and /contact/ keep the same path.
 */

type Redirect = { source: string; destination: string; statusCode: 301 };

const r = (source: string, destination: string): Redirect => ({
  source,
  destination,
  statusCode: 301,
});

/** Old blog posts lived at the root: /<slug>/ → /blog/<slug> */
export const legacyPostSlugs = [
  "top-5-neodent-implant-users",
  "kt-dental-joins-community-initiative-program-childrens-hospital",
  "kt-dental-love-for-every-child-community-program",
  "kt-dental-bat-tay-im8-cong-huong-cong-nghe-ai-trong-dieu-tri-implant-chuyen-sau",
  "kt-dental-restore-confidence-beyond-treatment",
  "australian-standard-dentistry-at-kt-dental",
  "mo-hinh-nha-khoa-theo-chuan-australia-tai-viet-nam",
  "bao-24h-chuan-muc-australia-tai-kt-dental",
  "vtv-kt-dental-tieu-chuan-australia-tai-kt-dental",
  "mo-hinh-phuc-hoi-nu-cuoi-tai-kt-dental",
  "buoc-tien-ai-dcarer-navigation-tai-kt-dental",
  "nha-khoa-uy-tin",
  "mo-hinh-nha-khoa-chuan-australia-tai-viet-nam",
  "kt-dental-theo-chuan-australia",
  "mo-hinh-nha-khoa-chuan-australia",
  "tai-tao-su-tu-tin",
  "vov-ghi-nhan-la-chuan-nha-khoa-australia",
] as const;

export const legacyRedirects: Redirect[] = [
  r("/dental-implant", "/treatments/dental-implants"),
  r("/dental-implant/", "/treatments/dental-implants"),
  r("/porcelain-t-veneers", "/treatments/porcelain-veneers"),
  r("/porcelain-t-veneers/", "/treatments/porcelain-veneers"),
  r("/vietnam-dental-tourism", "/dental-tourism-vietnam"),
  r("/vietnam-dental-tourism/", "/dental-tourism-vietnam"),
  r("/our-blog", "/blog"),
  r("/our-blog/", "/blog"),
  r("/category/our-blog", "/blog"),
  r("/category/our-blog/", "/blog"),
  r("/category/:slug*", "/blog"),
  r("/author/:slug*", "/blog"),
  r("/feed", "/blog"),
  r("/feed/", "/blog"),
  r("/home", "/"),
  // Added by the content import (checked against the live old site 2026-12-08).
  r("/home-page-2", "/"),
  r("/home-page-2/", "/"),
  r("/demo", "/"),
  r("/demo/", "/"),
  r("/cover/note-to-our-patients", "/note-to-our-patients"),
  r("/cover/note-to-our-patients/", "/note-to-our-patients"),
  r("/cover/:slug*", "/"),
  r("/smile_case/:slug*", "/results"),
  r("/catagory/:slug*", "/results"),
  r("/our-blog/page/:page*", "/blog"),
  r("/comments/feed", "/blog"),
  r("/comments/feed/", "/blog"),
  r("/sitemap_index.xml", "/sitemap.xml"),
  r("/wp-sitemap.xml", "/sitemap.xml"),
  r("/post-sitemap.xml", "/sitemap.xml"),
  r("/page-sitemap.xml", "/sitemap.xml"),
  r("/category-sitemap.xml", "/sitemap.xml"),
  ...legacyPostSlugs.flatMap((slug) => [
    r(`/${slug}`, `/blog/${slug}`),
    r(`/${slug}/`, `/blog/${slug}`),
  ]),
];
