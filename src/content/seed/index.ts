/**
 * Local seed content, used when Sanity is not configured and as the source for
 * `npm run seed:sanity` (scripts/seed-to-sanity.ts), which uploads it into Sanity.
 *
 * RULE: every string here is copied verbatim from https://ktdental.com.vn.
 * Do not write new marketing copy. Mark statistics/awards with `verified: false`
 * until the clinic provides evidence.
 */
import type { Seed } from "./types";
import { settings } from "./settings";
import { pages } from "./pages";
import { services } from "./services";
import { doctors } from "./doctors";
import { posts } from "./posts";
import { cases } from "./cases";

export const seed: Seed = { settings, pages, services, doctors, posts, cases, prices: [] };
