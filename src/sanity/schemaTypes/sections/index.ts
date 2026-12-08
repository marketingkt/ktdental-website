import { defineArrayMember, defineField, defineType } from "sanity";

const heading = defineField({ name: "heading", type: "string" });
const eyebrow = defineField({ name: "eyebrow", title: "Small label above heading", type: "string" });
const intro = defineField({ name: "intro", type: "richText" });
const anchor = defineField({
  name: "anchorId",
  title: "Anchor id",
  type: "slug",
  description: "Optional. Lets you link to this section with #id.",
});
const tone = defineField({
  name: "tone",
  title: "Background",
  type: "string",
  options: { list: ["ivory", "white", "sand", "ink", "teal"], layout: "radio", direction: "horizontal" },
  initialValue: "ivory",
});

const preview = (title: string) => ({
  select: { heading: "heading" },
  prepare: ({ heading }: { heading?: string }) => ({ title: heading || "(no heading)", subtitle: title }),
});

export const heroSection = defineType({
  name: "heroSection",
  title: "Hero",
  type: "object",
  fields: [
    eyebrow,
    defineField({ name: "heading", type: "string", description: "The page H1", validation: (r) => r.required() }),
    defineField({ name: "subheading", type: "text", rows: 3 }),
    defineField({ name: "image", type: "imageWithAlt" }),
    defineField({ name: "ctas", title: "Buttons", type: "array", of: [{ type: "cta" }], validation: (r) => r.max(2) }),
    defineField({ name: "badges", title: "Trust badges", type: "array", of: [{ type: "string" }] }),
    defineField({ name: "rating", title: "Rating text (e.g. 5.0 Google rating)", type: "string" }),
  ],
  preview: preview("Hero"),
});

export const textImageSection = defineType({
  name: "textImageSection",
  title: "Text + image",
  type: "object",
  fields: [
    anchor,
    tone,
    eyebrow,
    heading,
    defineField({ name: "body", type: "richText" }),
    defineField({ name: "image", type: "imageWithAlt" }),
    defineField({ name: "imagePosition", type: "string", options: { list: ["right", "left"] }, initialValue: "right" }),
    defineField({ name: "ctas", title: "Buttons", type: "array", of: [{ type: "cta" }] }),
  ],
  preview: preview("Text + image"),
});

export const featureGridSection = defineType({
  name: "featureGridSection",
  title: "Feature grid",
  type: "object",
  fields: [
    anchor,
    tone,
    eyebrow,
    heading,
    intro,
    defineField({ name: "columns", type: "number", options: { list: [2, 3, 4] }, initialValue: 3 }),
    defineField({
      name: "items",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "feature",
          fields: [
            { name: "title", type: "string" },
            { name: "body", type: "richText" },
            { name: "image", type: "imageWithAlt" },
            { name: "link", type: "cta" },
          ],
          preview: { select: { title: "title", media: "image" } },
        }),
      ],
    }),
    defineField({ name: "ctas", title: "Buttons", type: "array", of: [{ type: "cta" }] }),
  ],
  preview: preview("Feature grid"),
});

export const stepsSection = defineType({
  name: "stepsSection",
  title: "Steps / process",
  type: "object",
  fields: [
    anchor,
    tone,
    eyebrow,
    heading,
    intro,
    defineField({
      name: "steps",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "step",
          fields: [
            { name: "title", type: "string" },
            { name: "body", type: "richText" },
          ],
        }),
      ],
    }),
  ],
  preview: preview("Steps"),
});

export const statsSection = defineType({
  name: "statsSection",
  title: "Statistics / claims",
  type: "object",
  fields: [anchor, tone, heading, intro, defineField({ name: "items", type: "array", of: [{ type: "claim" }] })],
  preview: preview("Statistics"),
});

export const ctaSection = defineType({
  name: "ctaSection",
  title: "Call to action banner",
  type: "object",
  fields: [
    anchor,
    tone,
    eyebrow,
    heading,
    defineField({ name: "body", type: "richText" }),
    defineField({ name: "image", type: "imageWithAlt" }),
    defineField({ name: "ctas", title: "Buttons", type: "array", of: [{ type: "cta" }] }),
  ],
  preview: preview("Call to action"),
});

export const faqSection = defineType({
  name: "faqSection",
  title: "FAQ",
  type: "object",
  description: "Also outputs FAQPage structured data for Google.",
  fields: [
    anchor,
    tone,
    heading,
    intro,
    defineField({ name: "faqs", type: "array", of: [{ type: "reference", to: [{ type: "faq" }] }] }),
  ],
  preview: preview("FAQ"),
});

export const doctorsSection = defineType({
  name: "doctorsSection",
  title: "Doctors",
  type: "object",
  fields: [
    anchor,
    tone,
    eyebrow,
    heading,
    intro,
    defineField({
      name: "doctors",
      type: "array",
      description: "Leave empty to show all doctors in their set order.",
      of: [{ type: "reference", to: [{ type: "doctor" }] }],
    }),
  ],
  preview: preview("Doctors"),
});

export const casesSection = defineType({
  name: "casesSection",
  title: "Before & after cases",
  type: "object",
  fields: [
    anchor,
    tone,
    eyebrow,
    heading,
    intro,
    defineField({ name: "limit", type: "number", initialValue: 4 }),
    defineField({ name: "service", title: "Only cases for this service", type: "reference", to: [{ type: "service" }] }),
    defineField({ name: "cta", type: "cta" }),
  ],
  preview: preview("Before & after"),
});

export const servicesSection = defineType({
  name: "servicesSection",
  title: "Services",
  type: "object",
  fields: [
    anchor,
    tone,
    eyebrow,
    heading,
    intro,
    defineField({ name: "services", type: "array", of: [{ type: "reference", to: [{ type: "service" }] }] }),
  ],
  preview: preview("Services"),
});

export const postsSection = defineType({
  name: "postsSection",
  title: "Latest news",
  type: "object",
  fields: [anchor, tone, eyebrow, heading, defineField({ name: "limit", type: "number", initialValue: 3 })],
  preview: preview("Latest news"),
});

export const bookingSection = defineType({
  name: "bookingSection",
  title: "Booking form",
  type: "object",
  fields: [
    defineField({ name: "anchorId", type: "slug", initialValue: { current: "book" } }),
    tone,
    eyebrow,
    heading,
    defineField({ name: "body", type: "richText" }),
  ],
  preview: preview("Booking form"),
});

export const contactSection = defineType({
  name: "contactSection",
  title: "Contact details + map",
  type: "object",
  fields: [anchor, tone, eyebrow, heading, defineField({ name: "body", type: "richText" })],
  preview: preview("Contact details"),
});

export const pricingSection = defineType({
  name: "pricingSection",
  title: "Price list",
  type: "object",
  fields: [
    anchor,
    tone,
    heading,
    intro,
    defineField({ name: "service", title: "Only prices for this service", type: "reference", to: [{ type: "service" }] }),
  ],
  preview: preview("Price list"),
});

export const sectionTypes = [
  heroSection,
  textImageSection,
  featureGridSection,
  stepsSection,
  statsSection,
  ctaSection,
  faqSection,
  doctorsSection,
  casesSection,
  servicesSection,
  postsSection,
  bookingSection,
  contactSection,
  pricingSection,
];

export const sectionsField = defineField({
  name: "sections",
  title: "Page sections",
  type: "array",
  of: sectionTypes.map((t) => defineArrayMember({ type: t.name })),
});
