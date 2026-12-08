import { defineField, defineType } from "sanity";

/**
 * A marketing claim (statistic, award, comparison). Under Vietnamese advertising
 * rules and AHPRA guidelines, claims need evidence. Unverified claims are stored
 * but NOT shown on the website until "Evidence on file" is ticked.
 */
export const claim = defineType({
  name: "claim",
  title: "Claim / statistic",
  type: "object",
  fields: [
    defineField({ name: "value", title: "Value (e.g. 50,000+)", type: "string" }),
    defineField({ name: "label", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "verified",
      title: "Evidence on file",
      type: "boolean",
      initialValue: false,
      description: "Only tick when you hold written proof. Unticked claims are hidden on the site.",
    }),
    defineField({ name: "evidence", title: "Evidence (internal note)", type: "text", rows: 2 }),
  ],
  preview: {
    select: { value: "value", label: "label", verified: "verified" },
    prepare: ({ value, label, verified }) => ({
      title: [value, label].filter(Boolean).join(" "),
      subtitle: verified ? "Shown" : "Hidden: needs evidence",
    }),
  },
});
