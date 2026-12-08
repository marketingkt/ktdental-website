import type { Page } from "@/sanity/types";

// Page titles and meta from the old site. Sections are filled by the content import.
export const pages: Page[] = [
  { _id: "page-home", title: "Home", slug: "home", sections: [] },
  {
    _id: "page-dental-tourism-vietnam",
    title: "Vietnam Dental Tourism",
    slug: "dental-tourism-vietnam",
    seo: { title: "Vietnam Dental Tourism | Australian-Standard Care" },
    sections: [],
  },
  { _id: "page-results", title: "Results", slug: "results", seo: { title: "Results - KT Dental", description: "Transform Your Smile with KT Dental™" }, sections: [] },
  { _id: "page-contact", title: "Contact", slug: "contact", seo: { title: "Contact Us | KT Dental Vietnam" }, sections: [] },
];
