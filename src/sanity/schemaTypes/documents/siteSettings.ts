import { defineField, defineType } from "sanity";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  groups: [
    { name: "contact", title: "Contact", default: true },
    { name: "legal", title: "Licence & legal" },
    { name: "seo", title: "SEO defaults" },
  ],
  fields: [
    defineField({ name: "clinicName", type: "string", group: "contact", initialValue: "KT Dental Centre" }),
    defineField({
      name: "topBarText",
      title: "Top bar message",
      type: "string",
      group: "contact",
      description: 'Short line above the header, e.g. "Consultation in Sydney – Now Available". Leave empty to hide.',
    }),
    defineField({ name: "topBarLink", title: "Top bar link", type: "string", group: "contact", initialValue: "#book" }),
    defineField({ name: "phoneAustralia", title: "Australia phone (display)", type: "string", group: "contact" }),
    defineField({ name: "phoneAustraliaAlt", title: "Second Australia phone (display)", type: "string", group: "contact" }),
    defineField({ name: "phoneVietnam", title: "Vietnam phone (display)", type: "string", group: "contact" }),
    defineField({ name: "whatsappUrl", title: "WhatsApp link (wa.me/…)", type: "url", group: "contact" }),
    defineField({ name: "email", type: "string", group: "contact" }),
    defineField({ name: "street", type: "string", group: "contact" }),
    defineField({ name: "locality", title: "Ward / district", type: "string", group: "contact" }),
    defineField({ name: "city", type: "string", group: "contact" }),
    defineField({ name: "mapUrl", title: "Google Maps link", type: "url", group: "contact" }),
    defineField({ name: "geo", title: "Map coordinates", type: "geopoint", group: "contact" }),
    defineField({ name: "hoursLabel", title: "Opening hours (text)", type: "string", group: "contact" }),
    defineField({ name: "hoursNote", title: "Opening hours note", type: "string", group: "contact" }),
    defineField({
      name: "partnerOffices",
      title: "Cooperating offices (Australia)",
      type: "array",
      group: "contact",
      of: [
        {
          type: "object",
          name: "office",
          fields: [
            { name: "name", type: "string" },
            { name: "address", type: "string" },
          ],
        },
      ],
    }),
    defineField({
      name: "socials",
      type: "object",
      group: "contact",
      fields: [
        { name: "facebook", type: "url" },
        { name: "instagram", type: "url" },
        { name: "youtube", type: "url" },
      ],
    }),
    defineField({ name: "operationLicence", type: "string", group: "legal" }),
    defineField({ name: "businessRegistration", type: "string", group: "legal" }),
    defineField({ name: "footerDisclaimer", type: "text", rows: 3, group: "legal" }),
    defineField({ name: "defaultSeo", title: "Default SEO", type: "seo", group: "seo" }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});
