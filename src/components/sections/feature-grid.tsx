import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Section } from "@/sanity/types";
import { RichText } from "@/components/rich-text";
import { SanityImage } from "@/components/sanity-image";
import { cn } from "@/lib/utils";
import { CtaButtons } from "./cta-buttons";
import { SectionShell, SectionHeading, isDark } from "./section-shell";

type Props = Extract<Section, { _type: "featureGridSection" }> & { whatsappUrl?: string };

const cols = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" };

export function FeatureGrid({ anchorId, tone, eyebrow, heading, intro, columns = 3, items, ctas, whatsappUrl }: Props) {
  const dark = isDark(tone);
  return (
    <SectionShell tone={tone} id={anchorId}>
      <SectionHeading eyebrow={eyebrow} heading={heading} tone={tone} />
      {intro && <RichText value={intro} className={cn("mb-10 max-w-3xl", dark && "prose-invert")} />}
      <ul className={cn("grid gap-5", cols[columns] ?? cols[3])}>
        {items?.map((it) => (
          <li
            key={it._key}
            className={cn(
              "flex flex-col overflow-hidden rounded-[var(--radius-card)] border",
              dark ? "border-ivory/15 bg-ivory/5" : "border-ink/5 bg-white shadow-[var(--shadow-soft)]",
            )}
          >
            {it.image?.url && (
              <SanityImage image={it.image} className="aspect-[3/2] h-auto w-full object-cover" sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" />
            )}
            <div className="flex flex-1 flex-col p-6">
              {it.title && <h3 className="mb-3 text-xl">{it.title}</h3>}
              <RichText value={it.body} className={cn("prose-base", dark && "prose-invert")} />
              {it.link?.href && (
                <Link href={it.link.href} className={cn("mt-auto inline-flex items-center gap-2 pt-4 font-medium no-underline", dark ? "text-champagne" : "text-bronze")}>
                  {it.link.label} <ArrowRight className="size-4" aria-hidden />
                </Link>
              )}
            </div>
          </li>
        ))}
      </ul>
      <CtaButtons ctas={ctas} tone={tone} className="mt-10" whatsappUrl={whatsappUrl} />
    </SectionShell>
  );
}
