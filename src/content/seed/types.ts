import type { CaseItem, Doctor, Page, Post, PriceItem, Service, SiteSettings } from "@/sanity/types";

export type SeedCase = CaseItem & { serviceSlug?: string; consent: boolean };

export type Seed = {
  settings: SiteSettings;
  pages: Page[];
  services: (Service & { order?: number })[];
  doctors: (Doctor & { order?: number })[];
  posts: Post[];
  cases: SeedCase[];
  prices: PriceItem[];
};
