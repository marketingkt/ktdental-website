import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { buildMetadata } from "@/lib/seo";
import { getPosts, POSTS_PER_PAGE } from "@/sanity/fetch";
import { BlogIndex } from "@/components/blog-index";

type Props = { params: Promise<{ page: string }> };

export async function generateStaticParams() {
  const { total } = await getPosts(1);
  const pages = Math.ceil(total / POSTS_PER_PAGE);
  return Array.from({ length: Math.max(0, pages - 1) }, (_, i) => ({ page: String(i + 2) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await params;
  return buildMetadata({ title: `News – page ${page}`, path: `/blog/page/${page}` });
}

export default async function BlogPaged({ params }: Props) {
  const n = Number((await params).page);
  if (n === 1) permanentRedirect("/blog");
  if (!Number.isInteger(n) || n < 1) notFound();
  const { total } = await getPosts(1);
  if (n > Math.ceil(total / POSTS_PER_PAGE)) notFound();
  return <BlogIndex page={n} />;
}
