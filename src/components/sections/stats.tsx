import type { Section } from "@/sanity/types";
import { RichText } from "@/components/rich-text";
import { cn } from "@/lib/utils";
import { SectionShell, SectionHeading, isDark } from "./section-shell";

type Props = Extract<Section, { _type: "statsSection" }>;

/**
 * Only claims marked "Evidence on file" (verified) are shown, as required by
 * Vietnamese advertising rules and AHPRA guidelines. If none are verified the
 * section renders nothing.
 */
export function Stats({ anchorId, tone, heading, intro, items }: Props) {
  const shown = items?.filter((c) => c.verified) ?? [];
  if (!shown.length) return null;
  const dark = isDark(tone);
  return (
    <SectionShell tone={tone} id={anchorId}>
      <SectionHeading heading={heading} tone={tone} />
      {intro && <RichText value={intro} className={cn("mb-8 max-w-3xl", dark && "prose-invert")} />}
      <dl className="grid grid-cols-2 gap-6 lg:grid-cols-4">
        {shown.map((c) => (
          <div key={c.label} className={cn("border-l-2 pl-4", dark ? "border-champagne" : "border-bronze")}>
            {c.value && <dt className="font-serif text-3xl sm:text-4xl">{c.value}</dt>}
            <dd className={cn("mt-1", dark ? "text-ivory/80" : "text-graphite")}>{c.label}</dd>
          </div>
        ))}
      </dl>
    </SectionShell>
  );
}
