import Link from "next/link";
import type { SiteSettings } from "@/sanity/types";

/** One-line announcement above the header (Site settings → Top bar message). */
export function TopBar({ settings }: { settings: SiteSettings }) {
  if (!settings.topBarText) return null;
  const href = settings.topBarLink || "#book";
  return (
    <div className="bg-ink text-center text-sm text-ivory">
      <div className="container-site py-2">
        <Link href={href} className="text-ivory no-underline hover:text-champagne">
          {settings.topBarText} <span aria-hidden className="text-champagne">→</span>
        </Link>
      </div>
    </div>
  );
}
