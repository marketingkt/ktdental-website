/**
 * Turns raw Sanity documents (from dataset.ndjson) into the same shapes the GROQ
 * queries return: references resolved, slugs flattened, images → { url, alt }.
 */
import type { Img } from "@/sanity/types";

type Raw = Record<string, unknown> & { _id?: string; _type?: string };

const isObj = (v: unknown): v is Raw => typeof v === "object" && v !== null && !Array.isArray(v);

export function createResolver(docs: Raw[]) {
  const byId = new Map(docs.map((d) => [d._id as string, d]));

  function image(v: Raw): Img & { _type?: string; _key?: string } {
    const asset = String(v._sanityAsset ?? "");
    return {
      _type: v._type as string | undefined,
      _key: v._key as string | undefined,
      url: asset.replace(/^image@/, ""),
      alt: v.alt as string | undefined,
      caption: v.caption as string | undefined,
    };
  }

  function project(v: unknown, depth = 0): unknown {
    if (Array.isArray(v)) return v.map((x) => project(x, depth));
    if (!isObj(v)) return v;
    if (typeof v._sanityAsset === "string") return image(v);
    if (v._type === "slug") return v.current;
    if (v._type === "reference") {
      const target = byId.get(v._ref as string);
      return target && depth < 3 ? project(target, depth + 1) : null;
    }
    const outObj: Raw = {};
    for (const [k, val] of Object.entries(v)) outObj[k] = project(val, depth);
    // casesSection / pricingSection filter by service slug
    if (isObj(outObj.service) && typeof outObj.service.slug === "string") outObj.serviceSlug = outObj.service.slug;
    return outObj;
  }

  const ofType = <T>(type: string) =>
    docs.filter((d) => d._type === type && !String(d._id).startsWith("drafts.")).map((d) => project(d) as T);

  return { ofType, get: <T>(id: string) => (byId.has(id) ? (project(byId.get(id)) as T) : null) };
}
