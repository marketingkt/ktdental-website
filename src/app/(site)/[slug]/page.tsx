import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPage, getSettings, getSitemapData } from "@/sanity/fetch";
import { buildMetadata } from "@/lib/seo";
import { PageBuilderView } from "@/components/page-builder-view";

/**
 * Page-builder pages at the root: /results, /contact, /dental-tourism-vietnam,
 * policy pages, etc. Any Sanity "page" document except "home" is served here.
 */
type Props = { params: Promise<{ slug: string }> };

/** Page documents rendered by their own routes, not here. */
const RESERVED = new Set(["home", "blog"]);

export async function generateStaticParams() {
  const { pages } = await getSitemapData();
  return pages.filter((p) => !RESERVED.has(p.slug)).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page || RESERVED.has(slug)) return {};
  return buildMetadata({ title: page.title, path: `/${slug}`, seo: page.seo });
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (RESERVED.has(slug)) notFound();
  const [page, settings] = await Promise.all([getPage(slug), getSettings()]);
  if (!page) notFound();
  return (
    <PageBuilderView
      title={page.title}
      sections={page.sections}
      settings={settings}
      crumbs={[{ name: page.title, path: `/${slug}` }]}
    />
  );
}
