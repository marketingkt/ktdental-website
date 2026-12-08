import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";
import { getSitemapData } from "@/sanity/fetch";

export const revalidate = 3600;

/** Routes that exist in code (not page-builder slugs). */
const STATIC_ROUTES: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/treatments", priority: 0.9 },
  { path: "/dentists", priority: 0.7 },
  { path: "/blog", priority: 0.6 },
  { path: "/book", priority: 0.8 },
];

/** Page-builder slugs that map to a different URL. */
const PAGE_PATH: Record<string, string> = { home: "/" };

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const data = await getSitemapData();
  const now = new Date();
  const entries = new Map<string, MetadataRoute.Sitemap[number]>();
  const add = (path: string, priority: number, updatedAt?: string) =>
    entries.set(path, {
      url: absoluteUrl(path),
      lastModified: updatedAt ? new Date(updatedAt) : now,
      changeFrequency: "weekly",
      priority,
    });

  STATIC_ROUTES.forEach((r) => add(r.path, r.priority));
  data.pages.forEach((p) => add(PAGE_PATH[p.slug] ?? `/${p.slug}`, p.slug === "home" ? 1 : 0.8, p.updatedAt));
  data.services.forEach((s) => add(`/treatments/${s.slug}`, 0.9, s.updatedAt));
  data.doctors.forEach((d) => add(`/dentists/${d.slug}`, 0.6, d.updatedAt));
  data.posts.forEach((p) => add(`/blog/${p.slug}`, 0.5, p.updatedAt));

  return [...entries.values()];
}
