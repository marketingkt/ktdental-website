import type { Service } from "@/sanity/types";

// Titles and meta from the old service pages. Sections are filled by the content import.
export const services: (Service & { order?: number })[] = [
  {
    _id: "service-dental-implants",
    title: "Dental Implants",
    slug: "dental-implants",
    order: 1,
    procedureType: "SurgicalProcedure",
    bodyLocation: "Jaw bone and missing teeth",
    seo: { title: "Restore Your Smile with Dental Implants in Vietnam | KT Dental" },
    sections: [],
  },
  {
    _id: "service-porcelain-veneers",
    title: "T Veneers® - Cosmetic Dentistry",
    slug: "porcelain-veneers",
    order: 2,
    procedureType: "NoninvasiveProcedure",
    bodyLocation: "Teeth",
    sections: [],
  },
];
