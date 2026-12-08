import type { Section } from "@/sanity/types";
import { RichText } from "@/components/rich-text";
import { BookingForm } from "@/components/booking/booking-form";
import { cn } from "@/lib/utils";
import { SectionShell, SectionHeading, isDark } from "./section-shell";

type Props = Extract<Section, { _type: "bookingSection" }>;

export function Booking({ anchorId, tone = "sand", eyebrow, heading, body }: Props) {
  const dark = isDark(tone);
  return (
    <SectionShell tone={tone} id={anchorId || "book"}>
      <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
        <div>
          <SectionHeading eyebrow={eyebrow} heading={heading} tone={tone} className="mb-5" />
          <RichText value={body} className={cn(dark && "prose-invert")} />
        </div>
        <div className={cn("rounded-[var(--radius-card)] p-6 sm:p-8", dark ? "bg-ivory/5" : "bg-white shadow-[var(--shadow-soft)]")}>
          <BookingForm dark={dark} idPrefix={`book-${anchorId || "section"}`} />
        </div>
      </div>
    </SectionShell>
  );
}
