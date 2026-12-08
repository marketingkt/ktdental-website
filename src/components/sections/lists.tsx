import Link from "next/link";
import type { Section } from "@/sanity/types";
import { getCases, getDoctors, getPosts, getPrices, getServices } from "@/sanity/fetch";
import { RichText } from "@/components/rich-text";
import { DoctorCard } from "@/components/cards/doctor-card";
import { ServiceCard } from "@/components/cards/service-card";
import { PostCard } from "@/components/cards/post-card";
import { CaseCard } from "@/components/cards/case-card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CtaButtons } from "./cta-buttons";
import { SectionShell, SectionHeading, isDark } from "./section-shell";

type S<T extends Section["_type"]> = Extract<Section, { _type: T }>;

export async function DoctorsList({ anchorId, tone, eyebrow, heading, intro, doctors }: S<"doctorsSection">) {
  const list = doctors?.length ? doctors.filter(Boolean) : await getDoctors();
  if (!list.length) return null;
  return (
    <SectionShell tone={tone} id={anchorId}>
      <SectionHeading eyebrow={eyebrow} heading={heading} tone={tone} />
      {intro && <RichText value={intro} className={cn("mb-10 max-w-3xl", isDark(tone) && "prose-invert")} />}
      <ul className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
        {list.map((d) => (
          <li key={d._id}>
            <DoctorCard doctor={d} />
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}

export async function ServicesList({ anchorId, tone, eyebrow, heading, intro, services }: S<"servicesSection">) {
  const list = services?.length ? services.filter(Boolean) : await getServices();
  if (!list.length) return null;
  return (
    <SectionShell tone={tone} id={anchorId}>
      <SectionHeading eyebrow={eyebrow} heading={heading} tone={tone} />
      {intro && <RichText value={intro} className={cn("mb-10 max-w-3xl", isDark(tone) && "prose-invert")} />}
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((s) => (
          <li key={s._id}>
            <ServiceCard service={s} />
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}

export async function PostsList({ anchorId, tone, eyebrow, heading, limit = 3 }: S<"postsSection">) {
  const { posts } = await getPosts(1);
  const list = posts.slice(0, limit);
  if (!list.length) return null;
  return (
    <SectionShell tone={tone} id={anchorId}>
      <div className="flex items-end justify-between gap-4">
        <SectionHeading eyebrow={eyebrow} heading={heading} tone={tone} />
        <Button asChild variant="ghost" className="mb-8 hidden sm:inline-flex">
          <Link href="/blog">All news</Link>
        </Button>
      </div>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p) => (
          <li key={p._id}>
            <PostCard post={p} />
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}

export async function CasesList({ anchorId, tone, eyebrow, heading, intro, limit = 4, serviceSlug, cta }: S<"casesSection">) {
  const list = await getCases(serviceSlug ?? null, limit);
  if (!list.length) return null;
  const dark = isDark(tone);
  return (
    <SectionShell tone={tone} id={anchorId}>
      <SectionHeading eyebrow={eyebrow} heading={heading} tone={tone} />
      {intro && <RichText value={intro} className={cn("mb-10 max-w-3xl", dark && "prose-invert")} />}
      <ul className="grid gap-6 sm:grid-cols-2">
        {list.map((c) => (
          <li key={c._id}>
            <CaseCard item={c} />
          </li>
        ))}
      </ul>
      <p className={cn("mt-6 text-sm", dark ? "text-ivory/70" : "text-graphite")}>
        Results vary between patients. Any surgical or invasive procedure carries risks. Before and after photos are of
        real patients who consented to their use and may not represent results achievable for every patient.
      </p>
      {cta && <CtaButtons ctas={[cta]} tone={tone} className="mt-8" />}
    </SectionShell>
  );
}

export async function PricingList({ anchorId, tone, heading, intro, serviceSlug }: S<"pricingSection">) {
  const prices = await getPrices(serviceSlug ?? null);
  if (!prices.length) return null;
  const fmt = (n: number, c = "AUD") => new Intl.NumberFormat("en-AU", { style: "currency", currency: c, maximumFractionDigits: 0 }).format(n);
  return (
    <SectionShell tone={tone} id={anchorId}>
      <SectionHeading heading={heading} tone={tone} />
      {intro && <RichText value={intro} className="mb-8 max-w-3xl" />}
      <div className="overflow-hidden rounded-[var(--radius-card)] border border-ink/10 bg-white">
        <table className="w-full text-left">
          <thead className="bg-sand text-sm uppercase tracking-wider text-graphite">
            <tr>
              <th scope="col" className="px-5 py-3 font-medium">Treatment</th>
              <th scope="col" className="px-5 py-3 text-right font-medium">Price</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {prices.map((p) => (
              <tr key={p._id}>
                <td className="px-5 py-4">
                  <span className="font-medium">{p.name}</span>
                  {p.includes && <span className="block text-sm text-graphite">{p.includes}</span>}
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-right text-bronze">
                  {p.priceFrom != null && (p.priceTo ? `${fmt(p.priceFrom, p.currency)} – ${fmt(p.priceTo, p.currency)}` : `From ${fmt(p.priceFrom, p.currency)}`)}
                  {p.unit && <span className="block text-sm text-graphite">{p.unit}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionShell>
  );
}
