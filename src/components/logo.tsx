import { cn } from "@/lib/utils";

/**
 * Text wordmark placeholder. Replace with the official "KT+ Dental Centre" SVG
 * (white and black versions exist on the old site) once imported.
 */
export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2 leading-none", className)}>
      <span className={cn("font-serif text-3xl", inverted ? "text-ivory" : "text-ink")}>
        KT<span className="text-champagne-dark">+</span>
      </span>
      <span className="flex flex-col">
        <span className={cn("font-serif text-base tracking-[0.2em]", inverted ? "text-ivory" : "text-ink")}>DENTAL</span>
        <span className={cn("text-[0.65rem] tracking-[0.35em]", inverted ? "text-champagne" : "text-graphite")}>CENTRE</span>
      </span>
    </span>
  );
}
