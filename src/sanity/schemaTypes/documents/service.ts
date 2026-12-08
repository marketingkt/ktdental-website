import { defineField, defineType } from "sanity";
import { sectionsField } from "../sections";

export const service = defineType({
  name: "service",
  title: "Service / treatment",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "schema", title: "Structured data" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({ name: "title", type: "string", group: "content", validation: (r) => r.required() }),
    defineField({ name: "slug", type: "slug", group: "content", options: { source: "title" }, validation: (r) => r.required() }),
    defineField({ name: "order", type: "number", group: "content" }),
    defineField({ name: "excerpt", title: "Short description (cards)", type: "text", rows: 3, group: "content" }),
    defineField({ name: "image", title: "Card image", type: "imageWithAlt", group: "content" }),
    { ...sectionsField, group: "content" },
    defineField({
      name: "procedureType",
      title: "Procedure type",
      type: "string",
      group: "schema",
      options: { list: ["SurgicalProcedure", "NoninvasiveProcedure", "PercutaneousProcedure"] },
      initialValue: "SurgicalProcedure",
    }),
    defineField({ name: "bodyLocation", type: "string", group: "schema", initialValue: "Mouth, teeth and jaw" }),
    defineField({ name: "preparation", type: "text", rows: 2, group: "schema" }),
    defineField({ name: "followup", type: "text", rows: 2, group: "schema" }),
    defineField({ name: "howPerformed", type: "text", rows: 2, group: "schema" }),
    defineField({ name: "seo", type: "seo", group: "seo" }),
  ],
  orderings: [{ title: "Order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "slug.current", media: "image" } },
});
