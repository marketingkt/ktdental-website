import { Clock, Mail, MapPin, Phone } from "lucide-react";
import type { Section, SiteSettings } from "@/sanity/types";
import { RichText } from "@/components/rich-text";
import { WhatsAppIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { toTel } from "@/lib/utils";
import { SectionShell, SectionHeading } from "./section-shell";

type Props = Extract<Section, { _type: "contactSection" }> & { settings: SiteSettings };

export function Contact({ anchorId, tone, eyebrow, heading, body, settings: s }: Props) {
  const address = [s.street, s.locality, s.city, "Vietnam"].filter(Boolean).join(", ");
  const mapQuery = encodeURIComponent(`${siteConfig.legalName}, ${address}`);
  return (
    <SectionShell tone={tone} id={anchorId}>
      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <SectionHeading eyebrow={eyebrow} heading={heading} tone={tone} className="mb-5" />
          <RichText value={body} className="mb-8" />
          <ul className="space-y-5 text-lg">
            <li className="flex gap-4">
              <MapPin className="mt-1 size-5 shrink-0 text-bronze" aria-hidden />
              <span>
                <strong className="block font-medium">{siteConfig.legalName}</strong>
                {address}
              </span>
            </li>
            {s.phoneVietnam && (
              <li className="flex gap-4">
                <Phone className="mt-1 size-5 shrink-0 text-bronze" aria-hidden />
                <a href={`tel:${toTel(s.phoneVietnam)}`} data-track-location="contact" className="text-ink">{s.phoneVietnam}</a>
              </li>
            )}
            {s.phoneAustralia && (
              <li className="flex gap-4">
                <Phone className="mt-1 size-5 shrink-0 text-bronze" aria-hidden />
                <span>
                  Australia support line:{" "}
                  <a href={`tel:${toTel(s.phoneAustralia)}`} data-track-location="contact" className="text-ink">{s.phoneAustralia}</a>
                </span>
              </li>
            )}
            {s.email && (
              <li className="flex gap-4">
                <Mail className="mt-1 size-5 shrink-0 text-bronze" aria-hidden />
                <a href={`mailto:${s.email}`} className="text-ink">{s.email}</a>
              </li>
            )}
            {s.hoursLabel && (
              <li className="flex gap-4">
                <Clock className="mt-1 size-5 shrink-0 text-bronze" aria-hidden />
                <span>{s.hoursLabel}{s.hoursNote && <><br /><span className="text-graphite">{s.hoursNote}</span></>}</span>
              </li>
            )}
          </ul>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            {s.whatsappUrl && (
              <Button asChild variant="whatsapp" size="lg">
                <a href={s.whatsappUrl} target="_blank" rel="noopener noreferrer" data-track-location="contact">
                  <WhatsAppIcon /> Chat via WhatsApp
                </a>
              </Button>
            )}
            {s.phoneAustralia && (
              <Button asChild variant="secondary" size="lg">
                <a href={`tel:${toTel(s.phoneAustralia)}`} data-track-location="contact">Call now</a>
              </Button>
            )}
          </div>
        </div>
        <div className="min-h-80 overflow-hidden rounded-[var(--radius-card)] border border-ink/10 bg-sand">
          {/* Lazy iframe: no Maps API key needed */}
          <iframe
            title="KT Dental Centre on Google Maps"
            src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="size-full min-h-80 border-0"
          />
        </div>
      </div>
    </SectionShell>
  );
}
