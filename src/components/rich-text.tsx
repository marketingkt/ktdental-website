import Link from "next/link";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import type { Img, RichText as RT } from "@/sanity/types";
import { SanityImage } from "./sanity-image";
import { cn, isExternal } from "@/lib/utils";

function youtubeId(url?: string) {
  return url?.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)?.[1];
}

const components: PortableTextComponents = {
  types: {
    imageWithAlt: ({ value }: { value: Img }) => (
      <figure className="my-8">
        <SanityImage image={value} className="h-auto w-full rounded-[var(--radius-card)]" sizes="(min-width: 768px) 720px, 100vw" />
        {value.caption && <figcaption className="mt-2 text-sm text-graphite">{value.caption}</figcaption>}
      </figure>
    ),
    youtube: ({ value }: { value: { url?: string; title?: string } }) => {
      const id = youtubeId(value.url);
      if (!id) return null;
      return (
        <div className="relative my-8 aspect-video overflow-hidden rounded-[var(--radius-card)]">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}`}
            title={value.title ?? "YouTube video"}
            loading="lazy"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 size-full"
          />
        </div>
      );
    },
  },
  marks: {
    link: ({ value, children }) => {
      const href: string = value?.href ?? "#";
      return isExternal(href) ? (
        <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">
          {children}
        </a>
      ) : (
        <Link href={href}>{children}</Link>
      );
    },
  },
};

export function RichText({ value, className }: { value?: RT; className?: string }) {
  if (!value?.length) return null;
  return (
    <div className={cn("prose-kt", className)}>
      <PortableText value={value} components={components} />
    </div>
  );
}
