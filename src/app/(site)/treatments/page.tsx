import type { Metadata } from "next";
import { getServices } from "@/sanity/fetch";
import { buildMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/page-header";
import { ServiceCard } from "@/components/cards/service-card";

export const metadata: Metadata = buildMetadata({
  title: "Services",
  path: "/treatments",
  description: "Dental Implants, T Veneers® - Cosmetic Dentistry and Vietnam Dental Tourism at KT Dental Centre™, Ho Chi Minh City.",
});

export default async function TreatmentsPage() {
  const services = await getServices();
  return (
    <>
      <PageHeader title="Services" crumbs={[{ name: "Services", path: "/treatments" }]} />
      <section className="container-site py-14 sm:py-20">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <li key={s._id}>
              <ServiceCard service={s} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
