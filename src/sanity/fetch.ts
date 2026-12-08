import "server-only";
import { cache } from "react";
import type { QueryParams } from "next-sanity";
import { client } from "./client";
import * as q from "./queries";
import { seed } from "@/content/seed";
import type {
  CaseItem,
  Doctor,
  DoctorCard,
  Page,
  Post,
  PostCard,
  PriceItem,
  Service,
  ServiceCard,
  SiteSettings,
} from "./types";

/** Pages revalidate hourly, or instantly via the /api/revalidate webhook (tag "sanity"). */
const REVALIDATE = 3600;

async function sanity<T>(query: string, params: QueryParams = {}): Promise<T> {
  if (!client) throw new Error("Sanity is not configured");
  return client.fetch<T>(query, params, { next: { revalidate: REVALIDATE, tags: ["sanity"] } });
}

const byOrder = <T extends { order?: number }>(a: T, b: T) => (a.order ?? 99) - (b.order ?? 99);

export const getSettings = cache(async (): Promise<SiteSettings> => {
  if (!client) return seed.settings;
  const remote = await sanity<SiteSettings | null>(q.siteSettingsQuery);
  // Empty fields in Sanity fall back to the defaults copied from the old site
  return { ...seed.settings, ...stripEmpty(remote ?? {}) };
});

export const getPage = cache(async (slug: string): Promise<Page | null> => {
  if (!client) return seed.pages.find((p) => p.slug === slug) ?? null;
  return sanity<Page | null>(q.pageQuery, { slug });
});

export const getService = cache(async (slug: string): Promise<Service | null> => {
  if (!client) return seed.services.find((s) => s.slug === slug) ?? null;
  return sanity<Service | null>(q.serviceQuery, { slug });
});

export const getServices = cache(async (): Promise<ServiceCard[]> => {
  if (!client) return [...seed.services].sort(byOrder);
  return sanity<ServiceCard[]>(q.servicesQuery);
});

export const getDoctors = cache(async (): Promise<DoctorCard[]> => {
  if (!client) return [...seed.doctors].sort(byOrder);
  return sanity<DoctorCard[]>(q.doctorsQuery);
});

export const getDoctor = cache(async (slug: string): Promise<Doctor | null> => {
  if (!client) return seed.doctors.find((d) => d.slug === slug) ?? null;
  return sanity<Doctor | null>(q.doctorQuery, { slug });
});

export const POSTS_PER_PAGE = 9;

export const getPosts = cache(async (page = 1): Promise<{ posts: PostCard[]; total: number }> => {
  const from = (page - 1) * POSTS_PER_PAGE;
  const to = from + POSTS_PER_PAGE;
  if (!client) {
    const sorted = [...seed.posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
    return { posts: sorted.slice(from, to), total: sorted.length };
  }
  const [posts, total] = await Promise.all([
    sanity<PostCard[]>(q.postsQuery, { from, to }),
    sanity<number>(q.postCountQuery),
  ]);
  return { posts, total };
});

export const getPost = cache(async (slug: string): Promise<Post | null> => {
  if (!client) return seed.posts.find((p) => p.slug === slug) ?? null;
  return sanity<Post | null>(q.postQuery, { slug });
});

export const getCases = cache(async (service: string | null = null, limit = 50): Promise<CaseItem[]> => {
  if (!client)
    return seed.cases.filter((c) => c.consent && (!service || c.serviceSlug === service)).slice(0, limit);
  return sanity<CaseItem[]>(q.casesQuery, { service, limit });
});

export const getPrices = cache(async (service: string | null = null): Promise<PriceItem[]> => {
  if (!client) return seed.prices.filter((p) => !service || p.serviceSlug === service);
  return sanity<PriceItem[]>(q.pricesQuery, { service });
});

type SlugDate = { slug: string; updatedAt?: string };
export type SitemapData = { pages: SlugDate[]; services: SlugDate[]; doctors: SlugDate[]; posts: SlugDate[] };

export async function getSitemapData(): Promise<SitemapData> {
  if (!client)
    return {
      pages: seed.pages.filter((p) => !p.seo?.noIndex).map((p) => ({ slug: p.slug })),
      services: seed.services.map((s) => ({ slug: s.slug })),
      doctors: seed.doctors.map((d) => ({ slug: d.slug })),
      posts: seed.posts.map((p) => ({ slug: p.slug, updatedAt: p.updatedAt ?? p.publishedAt })),
    };
  return sanity<SitemapData>(q.sitemapQuery);
}

function stripEmpty<T extends object>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== null && v !== undefined && v !== ""),
  ) as Partial<T>;
}

/** Returns which of the given page slugs exist (used to only link to policy pages that have content). */
export const getExistingPageSlugs = cache(async (slugs: string[]): Promise<string[]> => {
  if (!client) return seed.pages.filter((p) => slugs.includes(p.slug)).map((p) => p.slug);
  return sanity<string[]>(`*[_type == "page" && slug.current in $slugs].slug.current`, { slugs });
});
