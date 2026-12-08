import Link from "next/link";
import { CalendarCheck, Phone } from "lucide-react";
import type { SiteSettings } from "@/sanity/types";
import { toTel } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/icons";

/**
 * Always-visible contact actions.
 * Mobile: a bottom bar (Call · WhatsApp · Book). Desktop: round buttons bottom-right.
 */
export function FloatingBar({ settings }: { settings: SiteSettings }) {
  const tel = toTel(settings.phoneAustralia);
  const wa = settings.whatsappUrl;
  return (
    <>
      {/* Mobile bar. Body has bottom padding so it never covers content. */}
      <div
        className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-ivory/95 px-3 pt-2 backdrop-blur lg:hidden"
        style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto grid max-w-md grid-cols-[auto_1fr_1.3fr] gap-2">
          {tel && (
            <a
              href={`tel:${tel}`}
              data-track-location="floating-bar"
              aria-label={`Call ${settings.phoneAustralia}`}
              className="inline-flex size-12 items-center justify-center rounded-full border border-ink/20 text-ink no-underline"
            >
              <Phone className="size-5" aria-hidden />
            </a>
          )}
          {wa && (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              data-track-location="floating-bar"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-whatsapp px-3 font-medium text-ink no-underline"
            >
              <WhatsAppIcon className="size-5" />
              WhatsApp
            </a>
          )}
          <Link
            href="/book"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-ink px-3 font-medium text-ivory no-underline"
          >
            <CalendarCheck className="size-5" aria-hidden />
            Book
          </Link>
        </div>
      </div>

      {/* Desktop floating buttons */}
      <div className="fixed bottom-6 right-6 z-40 hidden flex-col items-end gap-3 lg:flex">
        {wa && (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            data-track-location="floating-desktop"
            className="inline-flex h-14 items-center gap-2 rounded-full bg-whatsapp px-5 font-medium text-ink no-underline shadow-[var(--shadow-soft)] hover:brightness-95"
          >
            <WhatsAppIcon className="size-6" />
            Chat via WhatsApp
          </a>
        )}
        <Link
          href="/book"
          className="inline-flex h-14 items-center gap-2 rounded-full bg-ink px-6 font-medium text-ivory no-underline shadow-[var(--shadow-soft)] hover:bg-teal"
        >
          <CalendarCheck className="size-5" aria-hidden />
          Book Consultation
        </Link>
      </div>
    </>
  );
}
