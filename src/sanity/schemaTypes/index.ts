import { seo } from "./objects/seo";
import { imageWithAlt } from "./objects/imageWithAlt";
import { richText } from "./objects/richText";
import { cta } from "./objects/link";
import { claim } from "./objects/claim";
import { sectionTypes } from "./sections";
import { siteSettings } from "./documents/siteSettings";
import { page } from "./documents/page";
import { service } from "./documents/service";
import { doctor } from "./documents/doctor";
import { post } from "./documents/post";
import { category, faq, beforeAfterCase, priceItem } from "./documents/misc";

export const singletonTypes = new Set(["siteSettings"]);

export const schemaTypes = [
  seo,
  imageWithAlt,
  richText,
  cta,
  claim,
  ...sectionTypes,
  siteSettings,
  page,
  service,
  doctor,
  post,
  category,
  faq,
  beforeAfterCase,
  priceItem,
];
