import Link from "next/link";
import { getPosts, POSTS_PER_PAGE } from "@/sanity/fetch";
import { PageHeader } from "@/components/page-header";
import { PostCard } from "@/components/cards/post-card";
import { cn } from "@/lib/utils";

export async function BlogIndex({ page }: { page: number }) {
  const { posts, total } = await getPosts(page);
  const pages = Math.max(1, Math.ceil(total / POSTS_PER_PAGE));
  const href = (n: number) => (n === 1 ? "/blog" : `/blog/page/${n}`);
  return (
    <>
      <PageHeader title="News" crumbs={[{ name: "News", path: "/blog" }]} />
      <section className="container-site py-14 sm:py-20">
        {posts.length === 0 ? (
          <p className="text-graphite">No posts yet.</p>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <li key={p._id}>
                <PostCard post={p} />
              </li>
            ))}
          </ul>
        )}
        {pages > 1 && (
          <nav aria-label="Pagination" className="mt-12 flex justify-center gap-2">
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <Link
                key={n}
                href={href(n)}
                aria-current={n === page ? "page" : undefined}
                className={cn(
                  "inline-flex size-11 items-center justify-center rounded-full no-underline",
                  n === page ? "bg-ink text-ivory" : "text-ink hover:bg-sand",
                )}
              >
                {n}
              </Link>
            ))}
          </nav>
        )}
      </section>
    </>
  );
}
