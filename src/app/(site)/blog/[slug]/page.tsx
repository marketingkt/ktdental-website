import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPost, getSitemapData } from "@/sanity/fetch";
import { articleJsonLd, buildMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/page-header";
import { JsonLd } from "@/components/seo/json-ld";
import { RichText } from "@/components/rich-text";
import { SanityImage } from "@/components/sanity-image";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const { posts } = await getSitemapData();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getPost(slug);
  if (!p) return {};
  return buildMetadata({
    title: p.title,
    description: p.excerpt,
    path: `/blog/${slug}`,
    seo: p.seo,
    image: p.mainImage?.url,
    type: "article",
    publishedTime: p.publishedAt,
    modifiedTime: p.updatedAt,
  });
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const p = await getPost(slug);
  if (!p) notFound();
  const path = `/blog/${slug}`;
  return (
    <article lang={p.language === "vi" ? "vi" : undefined}>
      <PageHeader title={p.title} crumbs={[{ name: "News", path: "/blog" }, { name: p.title, path }]} />
      <div className="container-site max-w-3xl py-12 sm:py-16">
        <time dateTime={p.publishedAt} className="text-sm text-graphite">{formatDate(p.publishedAt)}</time>
        {p.mainImage?.url && (
          <SanityImage image={p.mainImage} priority className="mt-6 h-auto w-full rounded-[var(--radius-card)]" sizes="(min-width: 768px) 720px, 100vw" />
        )}
        <RichText value={p.body} className="mt-8" />
        <div className="mt-12 flex flex-col gap-3 border-t border-ink/10 pt-8 sm:flex-row">
          <Button asChild size="lg"><Link href="/book">Book Consultation</Link></Button>
          <Button asChild size="lg" variant="secondary"><Link href="/blog">All news</Link></Button>
        </div>
      </div>
      <JsonLd data={articleJsonLd(p, path)} />
    </article>
  );
}
