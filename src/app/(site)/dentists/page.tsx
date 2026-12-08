import type { Metadata } from "next";
import { getDoctors } from "@/sanity/fetch";
import { buildMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/page-header";
import { DoctorCard } from "@/components/cards/doctor-card";

export const metadata: Metadata = buildMetadata({
  title: "Our Dentists",
  path: "/dentists",
  description: "Meet the dentists at KT Dental Centre™, Ho Chi Minh City.",
});

export default async function DentistsPage() {
  const doctors = await getDoctors();
  return (
    <>
      <PageHeader title="Our Dentists" crumbs={[{ name: "Our Dentists", path: "/dentists" }]} />
      <section className="container-site py-14 sm:py-20">
        <ul className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
          {doctors.map((d) => (
            <li key={d._id}>
              <DoctorCard doctor={d} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
