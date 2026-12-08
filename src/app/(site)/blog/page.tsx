import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { BlogIndex } from "@/components/blog-index";

export const metadata: Metadata = buildMetadata({
  title: "News",
  path: "/blog",
  description: "News from KT Dental Centre™, Ho Chi Minh City.",
});

export default function BlogPage() {
  return <BlogIndex page={1} />;
}
