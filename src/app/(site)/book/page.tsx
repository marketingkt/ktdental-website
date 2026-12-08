import type { Metadata } from "next";
import { getSettings } from "@/sanity/fetch";
import { buildMetadata } from "@/lib/seo";
import { toTel } from "@/lib/utils";
import { PageHeader } from "@/components/page-header";
import { BookingForm } from "@/components/booking/booking-form";
import { WhatsAppIcon } from "@/components/icons";

export const metadata: Metadata = buildMetadata({
  title: "Book Consultation",
  path: "/book",
  description: "Book a consultation with KT Dental Centre™. Consultation in Sydney. Treatment in Vietnam.",
});

type Props = { searchParams: Promise<{ service?: string }> };

export default async function BookPage({ searchParams }: Props) {
  const [{ service }, s] = await Promise.all([searchParams, getSettings()]);
  return (
    <>
      <PageHeader title="Book Consultation" intro="Consultation in Sydney. Treatment in Vietnam." crumbs={[{ name: "Book Consultation", path: "/book" }]} />
      <section className="container-site grid gap-10 py-12 sm:py-16 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
        <div className="rounded-[var(--radius-card)] bg-white p-6 shadow-[var(--shadow-soft)] sm:p-8">
          <BookingForm defaultService={service} idPrefix="book-page" />
        </div>
        <aside className="space-y-4">
          <h2 className="text-2xl">Prefer to talk?</h2>
          {s.whatsappUrl && (
            <a href={s.whatsappUrl} target="_blank" rel="noopener noreferrer" data-track-location="book-page" className="flex items-center gap-3 rounded-[var(--radius-card)] bg-whatsapp px-5 py-4 font-medium text-ink no-underline">
              <WhatsAppIcon className="size-6" /> Chat via WhatsApp
            </a>
          )}
          {s.phoneAustralia && (
            <a href={`tel:${toTel(s.phoneAustralia)}`} data-track-location="book-page" className="block rounded-[var(--radius-card)] border border-ink/15 bg-white px-5 py-4 text-ink no-underline">
              <span className="block text-sm text-graphite">Australia support line</span>
              <span className="text-lg font-medium">{s.phoneAustralia}</span>
            </a>
          )}
          {s.phoneVietnam && (
            <a href={`tel:${toTel(s.phoneVietnam)}`} data-track-location="book-page" className="block rounded-[var(--radius-card)] border border-ink/15 bg-white px-5 py-4 text-ink no-underline">
              <span className="block text-sm text-graphite">Clinic in Ho Chi Minh City</span>
              <span className="text-lg font-medium">{s.phoneVietnam}</span>
            </a>
          )}
          {s.hoursLabel && <p className="text-graphite">{s.hoursLabel} (Vietnam time, GMT+7)</p>}
        </aside>
      </section>
    </>
  );
}
