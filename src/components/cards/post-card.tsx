import Link from "next/link";
import type { PostCard as P } from "@/sanity/types";
import { SanityImage } from "@/components/sanity-image";
import { formatDate } from "@/lib/utils";

export function PostCard({ post }: { post: P }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-ink/5 bg-white shadow-[var(--shadow-soft)]">
      <Link href={`/blog/${post.slug}`} className="relative block aspect-[3/2] overflow-hidden bg-sand" tabIndex={-1} aria-hidden>
        {post.mainImage?.url && (
          <SanityImage image={post.mainImage} fill sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
        )}
      </Link>
      <div className="flex flex-1 flex-col p-6" lang={post.language === "vi" ? "vi" : undefined}>
        <time dateTime={post.publishedAt} className="text-sm text-graphite">{formatDate(post.publishedAt)}</time>
        <h3 className="mt-2 text-xl">
          <Link href={`/blog/${post.slug}`} className="text-ink no-underline hover:text-teal">{post.title}</Link>
        </h3>
        {post.excerpt && <p className="mt-2 line-clamp-3 text-graphite">{post.excerpt}</p>}
      </div>
    </article>
  );
}
