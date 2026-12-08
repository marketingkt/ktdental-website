import type { Section } from "@/sanity/types";
import { RichText } from "@/components/rich-text";
import { SanityImage } from "@/components/sanity-image";
import { cn } from "@/lib/utils";
import { CtaButtons } from "./cta-buttons";
import { SectionShell, SectionHeading, isDark } from "./section-shell";

type Props = Extract<Section, { _type: "textImageSection" }> & { whatsappUrl?: string };

export function TextImage({ anchorId, tone, eyebrow, heading, body, image, imagePosition = "right", ctas, whatsappUrl }: Props) {
  const hasImage = Boolean(image?.url);
  return (
    <SectionShell tone={tone} id={anchorId}>
      <div className={cn("grid items-center gap-10", hasImage && "lg:grid-cols-2 lg:gap-16")}>
        <div className={cn(hasImage && imagePosition === "left" && "lg:order-2")}>
          <SectionHeading eyebrow={eyebrow} heading={heading} tone={tone} className="mb-6" />
          <RichText value={body} className={cn(isDark(tone) && "prose-invert")} />
          <CtaButtons ctas={ctas} tone={tone} className="mt-8" whatsappUrl={whatsappUrl} />
        </div>
        {hasImage && (
          <div className="overflow-hidden rounded-[var(--radius-card)] shadow-[var(--shadow-soft)]">
            <SanityImage image={image} className="h-auto w-full object-cover" sizes="(min-width: 1024px) 560px, 100vw" />
          </div>
        )}
      </div>
    </SectionShell>
  );
}
