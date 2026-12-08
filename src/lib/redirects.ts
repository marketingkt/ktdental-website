/**
 * 301 redirects from the old WordPress URLs (ktdental.com.vn) to the new routes.
 * Source of truth for the old URLs: post-sitemap.xml and page-sitemap.xml on the
 * old site (checked 2026-12-08). /results/ and /contact/ keep the same path.
 * Applied by src/middleware.ts (trailing slashes are stripped before lookup).
 */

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

/** Exact path matches (no trailing slash). */
export const legacyRedirects: Record<string, string> = {
  "/dental-implant": "/treatments/dental-implants",
  "/porcelain-t-veneers": "/treatments/porcelain-veneers",
  "/vietnam-dental-tourism": "/dental-tourism-vietnam",
  "/our-blog": "/blog",
  "/feed": "/blog",
  "/home": "/",
  // Added by the content import (checked against the live old site 2026-12-08)
  "/home-page-2": "/",
  "/demo": "/",
  "/cover/note-to-our-patients": "/note-to-our-patients",
  "/comments/feed": "/blog",
  ...Object.fromEntries(legacyPostSlugs.map((slug) => [`/${slug}`, `/blog/${slug}`])),
};

/** Prefix matches for WordPress archive URLs. */
const legacyPrefixes: [prefix: string, destination: string][] = [
  ["/category/", "/blog"],
  ["/author/", "/blog"],
  ["/tag/", "/blog"],
  ["/our-blog/page/", "/blog"],
  ["/cover/", "/"],
  ["/smile_case/", "/results"],
  ["/catagory/", "/results"], // sic: old site's case category base
];

/** Old XML sitemaps (have a file extension, so handled in next.config redirects, not middleware). */
export const legacySitemaps = [
  "/sitemap_index.xml",
  "/wp-sitemap.xml",
  "/post-sitemap.xml",
  "/page-sitemap.xml",
  "/category-sitemap.xml",
];

export function legacyRedirectMap(path: string): string | null {
  const exact = legacyRedirects[path];
  if (exact) return exact;
  // WordPress paginated posts and feeds, e.g. /<slug>/feed, /<slug>/amp
  const base = path.replace(/\/(feed|amp)$/, "");
  if (base !== path && legacyRedirects[base]) return legacyRedirects[base];
  for (const [prefix, dest] of legacyPrefixes) if (path.startsWith(prefix)) return dest;
  return null;
}
