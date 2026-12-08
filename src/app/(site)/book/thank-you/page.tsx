import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = buildMetadata({ title: "Thank you", path: "/book/thank-you", noIndex: true });

export default function ThankYouPage() {
  return (
    <section className="container-site py-24 text-center">
      <CheckCircle2 className="mx-auto size-14 text-success" aria-hidden />
      <h1 className="mt-6 text-4xl">Thank you</h1>
      <p className="mx-auto mt-4 max-w-md text-lg text-graphite">
        We have received your request. Our team will contact you to confirm your consultation.
      </p>
      <Button asChild className="mt-8"><Link href="/">Back to home</Link></Button>
    </section>
  );
}
