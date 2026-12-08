import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbJsonLd } from "@/lib/seo";

type Crumb = { name: string; path: string };

/** Title band with visible breadcrumbs (and BreadcrumbList JSON-LD) for inner pages. */
export function PageHeader({ title, intro, crumbs, as: Tag = "h1" }: { title: string; intro?: string; crumbs: Crumb[]; as?: "h1" | "p" }) {
  const all = [{ name: "Home", path: "/" }, ...crumbs];
  return (
    <div className="border-b border-ink/5 bg-sand">
      <div className="container-site py-10 sm:py-14">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1 text-sm text-graphite">
            {all.map((c, i) => (
              <li key={c.path} className="flex items-center gap-1">
                {i > 0 && <ChevronRight className="size-3.5" aria-hidden />}
                {i < all.length - 1 ? (
                  <Link href={c.path} className="text-graphite no-underline hover:text-teal">{c.name}</Link>
                ) : (
                  <span aria-current="page">{c.name}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <Tag className="mt-4 max-w-3xl font-serif text-4xl text-ink sm:text-5xl">{title}</Tag>
        {intro && <p className="mt-4 max-w-2xl text-lg text-graphite">{intro}</p>}
      </div>
      <JsonLd data={breadcrumbJsonLd(all)} />
    </div>
  );
}

/** Breadcrumb JSON-LD only, for pages whose H1 is in a hero section. */
export function BreadcrumbOnly({ crumbs }: { crumbs: Crumb[] }) {
  return <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, ...crumbs])} />;
}
