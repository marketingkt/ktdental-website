import { defineField, defineType } from "sanity";

export const cta = defineType({
  name: "cta",
  title: "Button",
  type: "object",
  fields: [
    defineField({ name: "label", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "href",
      title: "Link",
      type: "string",
      description: 'Path like "/contact", a full URL, or "#book" to open the booking form.',
      validation: (r) => r.required(),
    }),
    defineField({
      name: "variant",
      type: "string",
      options: { list: ["primary", "secondary", "whatsapp"] },
      initialValue: "primary",
    }),
  ],
});
