import type { Metadata } from "next";
import { toPlainText } from "next-sanity";
import { siteConfig } from "@/config/site";
import type { Doctor, Faq, Post, Seo, Service, SiteSettings } from "@/sanity/types";
import { toTel } from "./utils";

export const absoluteUrl = (path = "/") => `${siteConfig.url}${path === "/" ? "" : path}`;

type MetaInput = {
  title: string;
  description?: string;
  path: string;
  seo?: Seo;
  image?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  noIndex?: boolean;
};

/** Per-page metadata: title, description, canonical, Open Graph, Twitter. */
export function buildMetadata(input: MetaInput): Metadata {
  const title = input.seo?.title || input.title;
  const description = input.seo?.description || input.description || siteConfig.description;
  const image = input.seo?.image?.url || input.image || siteConfig.ogImage;
  const url = absoluteUrl(input.path);
  const noIndex = input.noIndex || input.seo?.noIndex;

  return {
    // Titles from the CMS are used as written (they often already contain the brand)
    title: { absolute: title.includes("KT Dental") ? title : `${title} | ${siteConfig.shortName}` },
    description,
    alternates: { canonical: url },
    robots: noIndex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: input.type ?? "website",
      url,
      title,
      description,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
      ...(input.type === "article"
        ? { publishedTime: input.publishedTime, modifiedTime: input.modifiedTime }
        : {}),
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

// ---------- schema.org JSON-LD ----------

const DENTIST_ID = `${siteConfig.url}/#dentist`;

export function dentistJsonLd(s: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": ["Dentist", "MedicalBusiness"],
    "@id": DENTIST_ID,
    name: s.clinicName || siteConfig.name,
    url: siteConfig.url,
    logo: absoluteUrl(siteConfig.logo),
    image: siteConfig.ogImage,
    description: siteConfig.description,
    telephone: toTel(s.phoneVietnam),
    email: s.email,
    priceRange: "$$",
    currenciesAccepted: "AUD, USD, VND",
    address: {
      "@type": "PostalAddress",
      streetAddress: s.street,
      addressLocality: [s.locality, s.city].filter(Boolean).join(", "),
      addressRegion: siteConfig.address.region,
      addressCountry: siteConfig.address.country,
    },
    geo: s.geo ? { "@type": "GeoCoordinates", latitude: s.geo.lat, longitude: s.geo.lng } : undefined,
    hasMap: s.mapUrl,
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: siteConfig.hours.days.map((d) => `https://schema.org/${d}`),
        opens: siteConfig.hours.opens,
        closes: siteConfig.hours.closes,
      },
    ],
    contactPoint: [
      s.phoneAustralia && {
        "@type": "ContactPoint",
        telephone: toTel(s.phoneAustralia),
        contactType: "customer support",
        areaServed: "AU",
        availableLanguage: ["English", "Vietnamese"],
      },
      s.phoneVietnam && {
        "@type": "ContactPoint",
        telephone: toTel(s.phoneVietnam),
        contactType: "reservations",
        areaServed: "VN",
        availableLanguage: ["English", "Vietnamese"],
      },
    ].filter(Boolean),
    sameAs: Object.values(s.socials ?? {}).filter(Boolean),
    medicalSpecialty: ["Dentistry", "Prosthodontics", "CosmeticDentistry"],
    isAcceptingNewPatients: true,
    identifier: s.operationLicence
      ? { "@type": "PropertyValue", name: "Operation Licence", value: s.operationLicence }
      : undefined,
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteConfig.url}/#website`,
    url: siteConfig.url,
    name: siteConfig.name,
    inLanguage: "en-AU",
    publisher: { "@id": DENTIST_ID },
  };
}

export function medicalProcedureJsonLd(service: Service, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "MedicalProcedure",
    "@id": `${absoluteUrl(path)}#procedure`,
    name: service.title,
    url: absoluteUrl(path),
    description: service.seo?.description || service.excerpt,
    image: service.image?.url,
    procedureType: service.procedureType ? `https://schema.org/${service.procedureType}` : undefined,
    bodyLocation: service.bodyLocation,
    preparation: service.preparation,
    followup: service.followup,
    howPerformed: service.howPerformed,
    recognizingAuthority: undefined,
    provider: { "@id": DENTIST_ID },
  };
}

export function faqJsonLd(faqs: Faq[]) {
  const items = faqs.filter((f) => f?.question && f.answer?.length);
  if (!items.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: toPlainText(f.answer) },
    })),
  };
}

export function physicianJsonLd(d: Doctor, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Physician",
    "@id": `${absoluteUrl(path)}#physician`,
    name: d.name,
    url: absoluteUrl(path),
    image: d.photo?.url,
    jobTitle: d.role,
    description: d.bio ? toPlainText(d.bio).slice(0, 300) : undefined,
    medicalSpecialty: "Dentistry",
    knowsLanguage: d.languages,
    hasCredential: d.qualifications?.map((q) => ({ "@type": "EducationalOccupationalCredential", name: q })),
    worksFor: { "@id": DENTIST_ID },
    // Physician extends MedicalBusiness: point to the clinic's address
    address: {
      "@type": "PostalAddress",
      streetAddress: siteConfig.address.street,
      addressLocality: siteConfig.address.region,
      addressCountry: siteConfig.address.country,
    },
  };
}

export function articleJsonLd(p: Post, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: p.title,
    url: absoluteUrl(path),
    image: p.mainImage?.url,
    datePublished: p.publishedAt,
    dateModified: p.updatedAt ?? p.publishedAt,
    inLanguage: p.language === "vi" ? "vi-VN" : "en-AU",
    author: { "@type": "Organization", name: siteConfig.name, url: siteConfig.url },
    publisher: { "@id": DENTIST_ID },
    mainEntityOfPage: absoluteUrl(path),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path),
    })),
  };
}
