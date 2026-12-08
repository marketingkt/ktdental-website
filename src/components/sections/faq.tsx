import { ChevronDown } from "lucide-react";
import type { Faq as FaqItem, Section } from "@/sanity/types";
import { RichText } from "@/components/rich-text";
import { cn } from "@/lib/utils";
import { SectionShell, SectionHeading, isDark } from "./section-shell";

type Props = Extract<Section, { _type: "faqSection" }>;

/**
 * FAQ list using native <details>, so answers are in the HTML for Google and work
 * without JavaScript. FAQPage JSON-LD is emitted once per page by <Sections>.
 */
export function Faq({ anchorId, tone, heading, intro, faqs }: Props) {
  const items = (faqs ?? []).filter((f): f is FaqItem => Boolean(f?.question));
  if (!items.length) return null;
  const dark = isDark(tone);
  return (
    <SectionShell tone={tone} id={anchorId}>
      <div className="mx-auto max-w-3xl">
        <SectionHeading heading={heading} tone={tone} />
        {intro && <RichText value={intro} className={cn("mb-6", dark && "prose-invert")} />}
        <div className={cn("divide-y border-y", dark ? "divide-ivory/15 border-ivory/15" : "divide-ink/10 border-ink/10")}>
          {items.map((f) => (
            <details key={f._id} className="group">
              <summary
                className={cn(
                  "flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-medium [&::-webkit-details-marker]:hidden",
                  dark ? "text-ivory hover:text-champagne" : "text-ink hover:text-teal",
                )}
              >
                {f.question}
                <ChevronDown className="size-5 shrink-0 text-bronze transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <RichText value={f.answer} className={cn("prose-base pb-5", dark && "prose-invert")} />
            </details>
          ))}
        </div>
      </div>
    </SectionShell>
  );
}
