import type { NextConfig } from "next";
import { legacySitemaps } from "./src/lib/redirects";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Trailing slashes and old WordPress URLs are redirected in one hop by src/middleware.ts
  skipTrailingSlashRedirect: true,
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [384, 640, 750, 828, 1080, 1200, 1600, 1920],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      { protocol: "https", hostname: "cdn.sanity.io" },
      // Temporary: images still served from the old WordPress site until they are
      // imported into Sanity. Remove once scripts/import has run.
      { protocol: "https", hostname: "ktdental.com.vn", pathname: "/wp-content/uploads/**" },
    ],
  },
  async redirects() {
    return legacySitemaps.map((source) => ({ source, destination: "/sitemap.xml", statusCode: 301 as const }));
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
    ];
  },
};

export default nextConfig;
