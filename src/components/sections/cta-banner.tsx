import type { Section } from "@/sanity/types";
import { RichText } from "@/components/rich-text";
import { SanityImage } from "@/components/sanity-image";
import { cn } from "@/lib/utils";
import { CtaButtons } from "./cta-buttons";
import { SectionShell, isDark } from "./section-shell";

type Props = Extract<Section, { _type: "ctaSection" }> & { whatsappUrl?: string };

export function CtaBanner({ anchorId, tone = "teal", eyebrow, heading, body, image, ctas, whatsappUrl }: Props) {
  const dark = isDark(tone);
  return (
    <SectionShell tone={tone} id={anchorId}>
      <div className={cn("grid items-center gap-10", image?.url && "lg:grid-cols-[1.2fr_1fr]")}>
        <div>
          {eyebrow && <p className={cn("mb-3 text-sm uppercase tracking-[0.2em]", dark ? "text-champagne" : "text-bronze")}>{eyebrow}</p>}
          {heading && <h2 className="text-3xl sm:text-4xl">{heading}</h2>}
          <RichText value={body} className={cn("mt-5", dark && "prose-invert")} />
          <CtaButtons ctas={ctas} tone={tone} className="mt-8" location="cta-banner" whatsappUrl={whatsappUrl} />
        </div>
        {image?.url && (
          <SanityImage image={image} className="h-auto w-full rounded-[var(--radius-card)] object-cover" sizes="(min-width: 1024px) 480px, 100vw" />
        )}
      </div>
    </SectionShell>
  );
}
