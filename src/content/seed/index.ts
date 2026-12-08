/**
 * Local seed content, used when Sanity is not configured.
 *
 * Source: src/content/seed/dataset.ndjson, the content copied verbatim from
 * https://ktdental.com.vn in `sanity dataset import` format. Import it into Sanity with
 *   npx sanity dataset import src/content/seed/dataset.ndjson production
 * After that, Sanity is the source of truth and this seed is only a fallback.
 *
 * RULE: never write new marketing copy here. Statistics and awards are claims with
 * `verified: false` until the clinic provides evidence.
 */
import raw from "./dataset.generated.json";
import { createResolver } from "./load";
import type { Seed, SeedCase } from "./types";
import type { Doctor, Page, Post, PriceItem, Service, SiteSettings } from "@/sanity/types";
import { settings as defaultSettings } from "./settings";
import { pages as defaultPages } from "./pages";
import { services as defaultServices } from "./services";
import { doctors as defaultDoctors } from "./doctors";

const r = createResolver(raw as Record<string, unknown>[]);
const pick = <T>(fromDataset: T[], fallback: T[]) => (fromDataset.length ? fromDataset : fallback);

export const seed: Seed = {
  settings: { ...defaultSettings, ...(r.get<SiteSettings>("siteSettings") ?? {}) },
  pages: pick(r.ofType<Page>("page"), defaultPages),
  services: pick(r.ofType<Service & { order?: number }>("service"), defaultServices),
  doctors: pick(r.ofType<Doctor & { order?: number }>("doctor"), defaultDoctors),
  posts: r.ofType<Post>("post"),
  cases: r.ofType<SeedCase>("beforeAfterCase"),
  prices: r.ofType<PriceItem>("priceItem"),
};
