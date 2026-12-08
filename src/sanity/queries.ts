import { defineQuery } from "next-sanity";

const img = (field: string) => `${field}{
  "url": asset->url,
  alt,
  caption,
  "width": asset->metadata.dimensions.width,
  "height": asset->metadata.dimensions.height,
  "lqip": asset->metadata.lqip
}`;

/** Rich text with inline images expanded to URLs. */
const rt = (field: string) => `${field}[]{
  ...,
  _type == "imageWithAlt" => {
    "url": asset->url,
    "width": asset->metadata.dimensions.width,
    "height": asset->metadata.dimensions.height,
    "lqip": asset->metadata.lqip
  }
}`;

const cta = `{label, href, variant}`;
const seo = `seo{title, description, noIndex, ${img("image")}}`;
const doctorCard = `_id, name, "slug": slug.current, role, ${img("photo")}, qualifications, specialties`;
const serviceCard = `_id, title, "slug": slug.current, excerpt, ${img("image")}`;

/** Projection for the page builder. Must stay in sync with types.ts → Section. */
const sections = `sections[]{
  _key,
  _type,
  "anchorId": anchorId.current,
  tone,
  eyebrow,
  heading,
  subheading,
  ${rt("body")},
  ${rt("intro")},
  imagePosition,
  columns,
  badges,
  rating,
  limit,
  ${img("image")},
  ctas[]${cta},
  cta${cta},
  items[]{
    _key, title, ${rt("body")}, value, label, verified,
    ${img("image")},
    link${cta}
  },
  steps[]{_key, title, ${rt("body")}},
  faqs[]->{_id, question, ${rt("answer")}},
  doctors[]->{${doctorCard}},
  services[]->{${serviceCard}},
  "serviceSlug": service->slug.current
}`;

export const siteSettingsQuery = defineQuery(`*[_type == "siteSettings"][0]{
  ..., "geo": geo{lat, lng}, defaultSeo{title, description, ${img("image")}}
}`);

export const pageQuery = defineQuery(`*[_type == "page" && slug.current == $slug][0]{
  _id, title, "slug": slug.current, ${sections}, ${seo}
}`);

export const serviceQuery = defineQuery(`*[_type == "service" && slug.current == $slug][0]{
  ${serviceCard}, procedureType, bodyLocation, preparation, followup, howPerformed, ${sections}, ${seo}
}`);

export const servicesQuery = defineQuery(`*[_type == "service"] | order(order asc, title asc){${serviceCard}}`);

export const doctorsQuery = defineQuery(`*[_type == "doctor"] | order(order asc, name asc){${doctorCard}}`);

export const doctorQuery = defineQuery(`*[_type == "doctor" && slug.current == $slug][0]{
  ${doctorCard}, languages, ${rt("bio")}, ${seo}
}`);

const postCard = `_id, title, "slug": slug.current, publishedAt, excerpt, language, ${img("mainImage")}`;

export const postsQuery = defineQuery(
  `*[_type == "post" && defined(slug.current)] | order(publishedAt desc)[$from...$to]{${postCard}}`,
);

export const postCountQuery = defineQuery(`count(*[_type == "post" && defined(slug.current)])`);

export const postQuery = defineQuery(`*[_type == "post" && slug.current == $slug][0]{
  ${postCard}, ${rt("body")}, "updatedAt": _updatedAt, ${seo}
}`);

export const casesQuery = defineQuery(`*[_type == "beforeAfterCase" && consent == true
  && (!defined($service) || service->slug.current == $service)] | order(order asc)[0...$limit]{
  _id, title, treatmentLabel, description, ${img("before")}, ${img("after")}, ${img("combined")}
}`);

export const pricesQuery = defineQuery(`*[_type == "priceItem"
  && (!defined($service) || service->slug.current == $service)] | order(order asc){
  _id, name, priceFrom, priceTo, currency, unit, includes, "serviceSlug": service->slug.current
}`);

export const sitemapQuery = defineQuery(`{
  "pages": *[_type == "page" && defined(slug.current) && seo.noIndex != true]{"slug": slug.current, "updatedAt": _updatedAt},
  "services": *[_type == "service" && defined(slug.current) && seo.noIndex != true]{"slug": slug.current, "updatedAt": _updatedAt},
  "doctors": *[_type == "doctor" && defined(slug.current)]{"slug": slug.current, "updatedAt": _updatedAt},
  "posts": *[_type == "post" && defined(slug.current) && seo.noIndex != true]{"slug": slug.current, "updatedAt": _updatedAt}
}`);
