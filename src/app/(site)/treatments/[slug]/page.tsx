import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getService, getServices, getSettings } from "@/sanity/fetch";
import { buildMetadata, medicalProcedureJsonLd } from "@/lib/seo";
import { PageBuilderView } from "@/components/page-builder-view";
import { JsonLd } from "@/components/seo/json-ld";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const services = await getServices();
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = await getService(slug);
  if (!service) return {};
  return buildMetadata({
    title: service.title,
    description: service.excerpt,
    path: `/treatments/${slug}`,
    seo: service.seo,
    image: service.image?.url,
  });
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const [service, settings] = await Promise.all([getService(slug), getSettings()]);
  if (!service) notFound();
  const path = `/treatments/${slug}`;
  return (
    <>
      <PageBuilderView
        title={service.title}
        sections={service.sections}
        settings={settings}
        crumbs={[
          { name: "Services", path: "/treatments" },
          { name: service.title, path },
        ]}
      />
      <JsonLd data={medicalProcedureJsonLd(service, path)} />
    </>
  );
}
