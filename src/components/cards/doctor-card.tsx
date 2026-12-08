import Link from "next/link";
import { UserRound } from "lucide-react";
import type { DoctorCard as D } from "@/sanity/types";
import { SanityImage } from "@/components/sanity-image";

export function DoctorCard({ doctor }: { doctor: D }) {
  return (
    <Link href={`/dentists/${doctor.slug}`} className="group block no-underline">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] bg-sand">
        {doctor.photo?.url ? (
          <SanityImage
            image={doctor.photo}
            alt={doctor.photo.alt || doctor.name}
            fill
            sizes="(min-width: 1024px) 270px, (min-width: 640px) 45vw, 90vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <UserRound className="absolute inset-0 m-auto size-16 text-champagne-dark" aria-hidden />
        )}
      </div>
      <h3 className="mt-4 text-xl group-hover:text-teal">{doctor.name}</h3>
      {doctor.role && <p className="text-graphite">{doctor.role}</p>}
    </Link>
  );
}
