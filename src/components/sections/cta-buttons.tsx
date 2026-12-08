import Link from "next/link";
import type { Cta, Tone } from "@/sanity/types";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/icons";
import { cn, isExternal } from "@/lib/utils";
import { isDark } from "./section-shell";

/**
 * Special hrefs: "#book" scrolls to the booking form at the bottom of every page,
 * "#whatsapp" → WhatsApp link from Site settings.
 * The "whatsapp" variant uses the WhatsApp green.
 */
export function CtaButtons({
  ctas,
  tone,
  className,
  location,
  whatsappUrl,
}: {
  ctas?: Cta[];
  tone?: Tone;
  className?: string;
  location?: string;
  whatsappUrl?: string;
}) {
  if (!ctas?.length) return null;
  return (
    <div className={cn("flex flex-col gap-3 sm:flex-row sm:flex-wrap", className)}>
      {ctas.map((c, i) => {
        const href =
          c.href === "#footer" ? "#book" : c.href === "#whatsapp" ? (whatsappUrl ?? "/contact") : c.href;
        const variant =
          c.variant === "whatsapp" ? "whatsapp" : c.variant === "secondary" ? (isDark(tone) ? "light" : "secondary") : isDark(tone) ? "champagne" : "primary";
        const external = isExternal(href);
        return (
          <Button key={`${c.label}-${i}`} asChild variant={variant} size="lg">
            {external || href.startsWith("#") ? (
              <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" data-track-location={location}>
                {c.variant === "whatsapp" && <WhatsAppIcon />}
                {c.label}
              </a>
            ) : (
              <Link href={href}>{c.label}</Link>
            )}
          </Button>
        );
      })}
    </div>
  );
}
