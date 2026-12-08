import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPage, getSettings } from "@/sanity/fetch";
import { buildMetadata } from "@/lib/seo";
import { siteConfig } from "@/config/site";
import { PageBuilderView } from "@/components/page-builder-view";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("home");
  return buildMetadata({ title: page?.seo?.title || siteConfig.name, path: "/", seo: page?.seo });
}

export default async function HomePage() {
  const [page, settings] = await Promise.all([getPage("home"), getSettings()]);
  if (!page) notFound();
  return <PageBuilderView title={siteConfig.name} sections={page.sections} settings={settings} />;
}
