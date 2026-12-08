import { defineField, defineType } from "sanity";

export const doctor = defineType({
  name: "doctor",
  title: "Doctor",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", type: "slug", options: { source: "name" }, validation: (r) => r.required() }),
    defineField({ name: "order", type: "number" }),
    defineField({ name: "role", title: "Title / role", type: "string" }),
    defineField({ name: "photo", type: "imageWithAlt" }),
    defineField({ name: "qualifications", type: "array", of: [{ type: "string" }] }),
    defineField({ name: "specialties", type: "array", of: [{ type: "string" }] }),
    defineField({ name: "languages", type: "array", of: [{ type: "string" }] }),
    defineField({ name: "bio", type: "richText" }),
    defineField({ name: "seo", type: "seo" }),
  ],
  orderings: [{ title: "Order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "name", subtitle: "role", media: "photo" } },
});
