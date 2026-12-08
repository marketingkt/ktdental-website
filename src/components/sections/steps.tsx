import type { Section } from "@/sanity/types";
import { RichText } from "@/components/rich-text";
import { cn } from "@/lib/utils";
import { SectionShell, SectionHeading, isDark } from "./section-shell";

type Props = Extract<Section, { _type: "stepsSection" }>;

export function Steps({ anchorId, tone, eyebrow, heading, intro, steps }: Props) {
  const dark = isDark(tone);
  return (
    <SectionShell tone={tone} id={anchorId}>
      <SectionHeading eyebrow={eyebrow} heading={heading} tone={tone} />
      {intro && <RichText value={intro} className={cn("mb-10 max-w-3xl", dark && "prose-invert")} />}
      <ol className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {steps?.map((s, i) => (
          <li key={s._key} className="relative pl-16">
            <span
              aria-hidden
              className={cn(
                "absolute left-0 top-0 flex size-11 items-center justify-center rounded-full font-serif text-lg",
                dark ? "bg-champagne text-ink" : "bg-teal text-white",
              )}
            >
              {i + 1}
            </span>
            {s.title && <h3 className="mb-2 text-xl">{s.title}</h3>}
            <RichText value={s.body} className={cn("prose-base", dark && "prose-invert")} />
          </li>
        ))}
      </ol>
    </SectionShell>
  );
}
