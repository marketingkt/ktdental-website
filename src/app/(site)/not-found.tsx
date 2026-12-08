import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="container-site py-24 text-center">
      <p className="text-sm uppercase tracking-[0.2em] text-bronze">404</p>
      <h1 className="mt-3 text-4xl">Page not found</h1>
      <p className="mx-auto mt-4 max-w-md text-graphite">The page you are looking for has moved or no longer exists.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Button asChild><Link href="/">Home</Link></Button>
        <Button asChild variant="secondary"><Link href="/contact">Contact</Link></Button>
      </div>
    </section>
  );
}
