import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ServiceCard as S } from "@/sanity/types";
import { SanityImage } from "@/components/sanity-image";

export function ServiceCard({ service }: { service: S }) {
  return (
    <Link
      href={`/treatments/${service.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-ink/5 bg-white no-underline shadow-[var(--shadow-soft)]"
    >
      {service.image?.url && (
        <div className="relative aspect-[3/2] overflow-hidden">
          <SanityImage image={service.image} fill sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
        </div>
      )}
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-xl text-ink">{service.title}</h3>
        {service.excerpt && <p className="mt-2 text-graphite">{service.excerpt}</p>}
        <span className="mt-auto inline-flex items-center gap-2 pt-4 font-medium text-bronze">
          Learn more <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
        </span>
      </div>
    </Link>
  );
}
