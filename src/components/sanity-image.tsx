import Image, { type ImageProps } from "next/image";
import type { Img } from "@/sanity/types";

type Props = Omit<ImageProps, "src" | "alt" | "width" | "height"> & {
  image?: Img | null;
  alt?: string;
  width?: number;
  height?: number;
};

/** next/image for CMS images. Serves AVIF/WebP via the Next.js optimiser, blur placeholder from Sanity LQIP. */
export function SanityImage({ image, alt, width, height, fill, sizes, ...rest }: Props) {
  if (!image?.url) return null;
  const w = width ?? image.width ?? 1200;
  const h = height ?? image.height ?? Math.round((w * 2) / 3);
  return (
    <Image
      src={image.url}
      alt={alt ?? image.alt ?? ""}
      {...(fill ? { fill: true } : { width: w, height: h })}
      sizes={sizes ?? "(min-width: 1024px) 50vw, 100vw"}
      placeholder={image.lqip ? "blur" : "empty"}
      blurDataURL={image.lqip}
      {...rest}
    />
  );
}
