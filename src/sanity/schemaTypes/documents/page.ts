import { defineField, defineType } from "sanity";
import { sectionsField } from "../sections";

export const page = defineType({
  name: "page",
  title: "Page",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({ name: "title", type: "string", group: "content", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      type: "slug",
      group: "content",
      description: 'Use "home" for the home page.',
      options: { source: "title" },
      validation: (r) => r.required(),
    }),
    { ...sectionsField, group: "content" },
    defineField({ name: "seo", type: "seo", group: "seo" }),
  ],
  preview: { select: { title: "title", subtitle: "slug.current" } },
});
