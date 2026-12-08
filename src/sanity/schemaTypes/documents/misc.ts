import { defineField, defineType } from "sanity";

export const category = defineType({
  name: "category",
  title: "Category",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", type: "slug", options: { source: "title" } }),
  ],
});

export const faq = defineType({
  name: "faq",
  title: "FAQ",
  type: "document",
  fields: [
    defineField({ name: "question", type: "string", validation: (r) => r.required() }),
    defineField({ name: "answer", type: "richText", validation: (r) => r.required() }),
    defineField({ name: "order", type: "number" }),
  ],
  preview: { select: { title: "question" } },
});

export const beforeAfterCase = defineType({
  name: "beforeAfterCase",
  title: "Before & after case",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string" }),
    defineField({ name: "treatmentLabel", title: "Treatment (label shown)", type: "string" }),
    defineField({ name: "service", type: "reference", to: [{ type: "service" }] }),
    defineField({ name: "before", type: "imageWithAlt" }),
    defineField({ name: "after", type: "imageWithAlt" }),
    defineField({
      name: "combined",
      title: "Single before/after image",
      type: "imageWithAlt",
      description: "Use instead of separate before/after images if you only have a combined photo.",
    }),
    defineField({ name: "description", type: "text", rows: 3 }),
    defineField({
      name: "consent",
      title: "Patient consent on file",
      type: "boolean",
      initialValue: false,
      description: "Required by AHPRA guidelines. Cases without consent are hidden.",
    }),
    defineField({ name: "order", type: "number" }),
  ],
  preview: { select: { title: "title", subtitle: "treatmentLabel", media: "after" } },
});

export const priceItem = defineType({
  name: "priceItem",
  title: "Price",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "service", type: "reference", to: [{ type: "service" }] }),
    defineField({ name: "priceFrom", title: "Price from", type: "number" }),
    defineField({ name: "priceTo", title: "Price to (optional)", type: "number" }),
    defineField({ name: "currency", type: "string", options: { list: ["AUD", "USD", "VND"] }, initialValue: "AUD" }),
    defineField({ name: "unit", type: "string", description: 'e.g. "per tooth", "per arch"' }),
    defineField({ name: "includes", type: "text", rows: 2 }),
    defineField({ name: "order", type: "number" }),
  ],
  preview: { select: { title: "name", subtitle: "priceFrom" } },
});
