/**
 * Shapes returned by the GROQ queries in ./queries.ts.
 * The local seed (src/content/seed) uses the same shapes, so the site renders
 * identically from Sanity or from the seed.
 */
import type { PortableTextBlock } from "@portabletext/react";

export type Img = {
  url: string;
  alt?: string;
  width?: number;
  height?: number;
  lqip?: string;
  caption?: string;
};

export type RichText = PortableTextBlock[];

export type Cta = { label: string; href: string; variant?: "primary" | "secondary" | "whatsapp" };

export type Seo = { title?: string; description?: string; image?: Img; noIndex?: boolean };

export type Claim = { value?: string; label: string; verified?: boolean };

export type Faq = { _id: string; question: string; answer: RichText };

export type DoctorCard = {
  _id: string;
  name: string;
  slug: string;
  role?: string;
  photo?: Img;
  qualifications?: string[];
  specialties?: string[];
};

export type Doctor = DoctorCard & { languages?: string[]; bio?: RichText; seo?: Seo };

export type ServiceCard = { _id: string; title: string; slug: string; excerpt?: string; image?: Img };

export type CaseItem = {
  _id: string;
  title?: string;
  treatmentLabel?: string;
  before?: Img;
  after?: Img;
  combined?: Img;
  description?: string;
};

export type PostCard = {
  _id: string;
  title: string;
  slug: string;
  publishedAt: string;
  excerpt?: string;
  mainImage?: Img;
  language?: "en" | "vi";
};

export type Post = PostCard & { body?: RichText; seo?: Seo; updatedAt?: string };

export type PriceItem = {
  _id: string;
  name: string;
  priceFrom?: number;
  priceTo?: number;
  currency?: string;
  unit?: string;
  includes?: string;
  serviceSlug?: string;
};

type Base = { _key: string; anchorId?: string; tone?: Tone; eyebrow?: string; heading?: string };
export type Tone = "ivory" | "white" | "sand" | "ink" | "teal";

export type Section =
  | (Base & {
      _type: "heroSection";
      subheading?: string;
      image?: Img;
      ctas?: Cta[];
      badges?: string[];
      rating?: string;
    })
  | (Base & {
      _type: "textImageSection";
      body?: RichText;
      image?: Img;
      imagePosition?: "left" | "right";
      ctas?: Cta[];
    })
  | (Base & {
      _type: "featureGridSection";
      intro?: RichText;
      columns?: 2 | 3 | 4;
      items?: { _key: string; title?: string; body?: RichText; image?: Img; link?: Cta }[];
      ctas?: Cta[];
    })
  | (Base & { _type: "stepsSection"; intro?: RichText; steps?: { _key: string; title?: string; body?: RichText }[] })
  | (Base & { _type: "statsSection"; intro?: RichText; items?: Claim[] })
  | (Base & { _type: "ctaSection"; body?: RichText; image?: Img; ctas?: Cta[] })
  | (Base & { _type: "faqSection"; intro?: RichText; faqs?: Faq[] })
  | (Base & { _type: "doctorsSection"; intro?: RichText; doctors?: DoctorCard[] })
  | (Base & { _type: "casesSection"; intro?: RichText; limit?: number; serviceSlug?: string; cta?: Cta })
  | (Base & { _type: "servicesSection"; intro?: RichText; services?: ServiceCard[] })
  | (Base & { _type: "postsSection"; limit?: number })
  | (Base & { _type: "bookingSection"; body?: RichText })
  | (Base & { _type: "contactSection"; body?: RichText })
  | (Base & { _type: "pricingSection"; intro?: RichText; serviceSlug?: string });

export type Page = { _id: string; title: string; slug: string; sections?: Section[]; seo?: Seo };

export type Service = ServiceCard & {
  sections?: Section[];
  seo?: Seo;
  procedureType?: string;
  bodyLocation?: string;
  preparation?: string;
  followup?: string;
  howPerformed?: string;
};

export type SiteSettings = {
  clinicName?: string;
  topBarText?: string;
  topBarLink?: string;
  phoneAustralia?: string;
  phoneAustraliaAlt?: string;
  phoneVietnam?: string;
  whatsappUrl?: string;
  email?: string;
  street?: string;
  locality?: string;
  city?: string;
  mapUrl?: string;
  geo?: { lat: number; lng: number };
  hoursLabel?: string;
  hoursNote?: string;
  partnerOffices?: { name: string; address: string }[];
  socials?: { facebook?: string; instagram?: string; youtube?: string };
  operationLicence?: string;
  businessRegistration?: string;
  footerDisclaimer?: string;
  defaultSeo?: Seo;
};
