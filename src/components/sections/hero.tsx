import { Star, ShieldCheck } from "lucide-react";
import type { Section } from "@/sanity/types";
import { SanityImage } from "@/components/sanity-image";
import { CtaButtons } from "./cta-buttons";

type Props = Extract<Section, { _type: "heroSection" }> & { whatsappUrl?: string; isFirst?: boolean };

export function Hero({ eyebrow, heading, subheading, image, ctas, badges, rating, whatsappUrl, isFirst = true }: Props) {
  const Tag = isFirst ? "h1" : "h2";
  return (
    <section className="relative overflow-hidden bg-ink text-ivory">
      {image?.url && (
        <div className="absolute inset-0">
          {/* LCP image: priority + fetchPriority high */}
          <SanityImage image={image} fill priority={isFirst} sizes="100vw" className="object-cover opacity-45" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/30 sm:bg-gradient-to-r" />
        </div>
      )}
      <div className="container-site relative flex min-h-[78svh] flex-col justify-end pb-14 pt-24 sm:min-h-[70vh] sm:justify-center sm:pb-20">
        <div className="max-w-2xl">
          {eyebrow && <p className="mb-4 text-sm font-medium uppercase tracking-[0.25em] text-champagne">{eyebrow}</p>}
          <Tag className="text-4xl text-ivory sm:text-5xl lg:text-6xl">{heading}</Tag>
          {subheading && <p className="mt-5 text-lg text-ivory/85 sm:text-xl">{subheading}</p>}
          {rating && (
            <p className="mt-5 flex items-center gap-2 text-ivory/90">
              <span className="flex text-champagne" aria-hidden>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-4 fill-current" />
                ))}
              </span>
              {rating}
            </p>
          )}
          <CtaButtons ctas={ctas} tone="ink" className="mt-8" location="hero" whatsappUrl={whatsappUrl} />
          {badges && badges.length > 0 && (
            <ul className="mt-8 grid gap-3 text-sm text-ivory/85 sm:grid-cols-2">
              {badges.map((b) => (
                <li key={b} className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-champagne" aria-hidden />
                  {b}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
