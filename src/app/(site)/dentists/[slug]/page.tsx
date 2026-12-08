import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { UserRound } from "lucide-react";
import { getDoctor, getDoctors } from "@/sanity/fetch";
import { buildMetadata, physicianJsonLd } from "@/lib/seo";
import { PageHeader } from "@/components/page-header";
import { JsonLd } from "@/components/seo/json-ld";
import { RichText } from "@/components/rich-text";
import { SanityImage } from "@/components/sanity-image";
import { Button } from "@/components/ui/button";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const doctors = await getDoctors();
  return doctors.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const d = await getDoctor(slug);
  if (!d) return {};
  return buildMetadata({
    title: d.name,
    description: [d.role, "KT Dental Centre™, Ho Chi Minh City"].filter(Boolean).join(" – "),
    path: `/dentists/${slug}`,
    seo: d.seo,
    image: d.photo?.url,
  });
}

export default async function DoctorPage({ params }: Props) {
  const { slug } = await params;
  const d = await getDoctor(slug);
  if (!d) notFound();
  const path = `/dentists/${slug}`;
  return (
    <>
      <PageHeader
        title={d.name}
        intro={d.role}
        crumbs={[
          { name: "Our Dentists", path: "/dentists" },
          { name: d.name, path },
        ]}
      />
      <section className="container-site grid gap-10 py-14 sm:py-20 lg:grid-cols-[360px_1fr] lg:gap-16">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] bg-sand">
          {d.photo?.url ? (
            <SanityImage image={d.photo} alt={d.photo.alt || d.name} fill priority sizes="(min-width: 1024px) 360px, 100vw" className="object-cover" />
          ) : (
            <UserRound className="absolute inset-0 m-auto size-20 text-champagne-dark" aria-hidden />
          )}
        </div>
        <div>
          {d.qualifications && d.qualifications.length > 0 && (
            <>
              <h2 className="mb-3 text-2xl">Qualifications</h2>
              <ul className="mb-8 list-disc space-y-1 pl-5 text-graphite">
                {d.qualifications.map((q) => <li key={q}>{q}</li>)}
              </ul>
            </>
          )}
          {d.specialties && d.specialties.length > 0 && (
            <>
              <h2 className="mb-3 text-2xl">Areas of practice</h2>
              <ul className="mb-8 flex flex-wrap gap-2">
                {d.specialties.map((s) => <li key={s} className="rounded-full bg-sand px-4 py-1.5 text-sm">{s}</li>)}
              </ul>
            </>
          )}
          <RichText value={d.bio} />
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg"><Link href="/book">Book Consultation</Link></Button>
            <Button asChild size="lg" variant="secondary"><Link href="/dentists">All dentists</Link></Button>
          </div>
        </div>
      </section>
      <JsonLd data={physicianJsonLd(d, path)} />
    </>
  );
}
