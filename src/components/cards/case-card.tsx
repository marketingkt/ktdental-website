import type { CaseItem } from "@/sanity/types";
import { SanityImage } from "@/components/sanity-image";

export function CaseCard({ item }: { item: CaseItem }) {
  const pair = item.before?.url && item.after?.url;
  return (
    <figure className="overflow-hidden rounded-[var(--radius-card)] border border-ink/5 bg-white shadow-[var(--shadow-soft)]">
      {pair ? (
        <div className="grid grid-cols-2">
          {(["before", "after"] as const).map((k) => (
            <div key={k} className="relative aspect-square">
              <SanityImage image={item[k]} fill sizes="(min-width: 1024px) 280px, 50vw" className="object-cover" />
              <span className="absolute left-2 top-2 rounded-full bg-ink/80 px-2.5 py-1 text-xs uppercase tracking-wider text-ivory">
                {k === "before" ? "Before" : "After"}
              </span>
            </div>
          ))}
        </div>
      ) : (
        item.combined?.url && (
          <SanityImage image={item.combined} className="h-auto w-full" sizes="(min-width: 1024px) 560px, 100vw" />
        )
      )}
      <figcaption className="p-5">
        {item.treatmentLabel && (
          <p className="text-graphite">
            <span className="font-medium text-ink">Treatment:</span> {item.treatmentLabel}
          </p>
        )}
        {item.description && <p className="mt-1 text-sm text-graphite">{item.description}</p>}
      </figcaption>
    </figure>
  );
}
