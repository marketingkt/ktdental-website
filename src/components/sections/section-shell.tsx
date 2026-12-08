import type { ReactNode } from "react";
import type { Tone } from "@/sanity/types";
import { cn } from "@/lib/utils";

const tones: Record<Tone, string> = {
  ivory: "bg-ivory",
  white: "bg-white",
  sand: "bg-sand",
  ink: "bg-ink text-ivory [&_h2]:text-ivory [&_h3]:text-ivory",
  teal: "bg-teal text-white [&_h2]:text-white [&_h3]:text-white",
};

export const isDark = (tone?: Tone) => tone === "ink" || tone === "teal";

export function SectionShell({
  tone = "ivory",
  id,
  className,
  children,
}: {
  tone?: Tone;
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={cn("py-14 sm:py-20", tones[tone], className)}>
      <div className="container-site">{children}</div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  heading,
  tone,
  as: Tag = "h2",
  center = false,
  className,
}: {
  eyebrow?: string;
  heading?: string;
  tone?: Tone;
  as?: "h1" | "h2";
  center?: boolean;
  className?: string;
}) {
  if (!heading && !eyebrow) return null;
  return (
    <div className={cn("mb-8 max-w-3xl sm:mb-10", center && "mx-auto text-center", className)}>
      {eyebrow && (
        <p className={cn("mb-3 text-sm font-medium uppercase tracking-[0.2em]", isDark(tone) ? "text-champagne" : "text-bronze")}>
          {eyebrow}
        </p>
      )}
      {heading && <Tag className="text-3xl sm:text-4xl">{heading}</Tag>}
    </div>
  );
}
