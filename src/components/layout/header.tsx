import Link from "next/link";
import { ChevronDown, Phone } from "lucide-react";
import { mainNav } from "@/config/site";
import type { SiteSettings } from "@/sanity/types";
import { toTel } from "@/lib/utils";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { MobileMenu } from "./mobile-menu";

export function Header({ settings }: { settings: SiteSettings }) {
  const phone = settings.phoneAustralia;
  return (
    <header className="sticky top-0 z-40 border-b border-ink/5 bg-ivory/95 backdrop-blur supports-[backdrop-filter]:bg-ivory/80">
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:rounded focus:bg-ink focus:px-3 focus:py-2 focus:text-ivory">
        Skip to content
      </a>
      <div className="container-site flex h-16 items-center justify-between gap-4 lg:h-20">
        <Link href="/" aria-label="KT Dental Centre home" className="no-underline">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {mainNav.map((item) =>
              "children" in item ? (
                <li key={item.href} className="group relative">
                  <Link href={item.href} className="flex items-center gap-1 rounded-full px-4 py-2 text-[0.95rem] text-ink no-underline hover:bg-sand">
                    {item.label}
                    <ChevronDown className="size-4 text-bronze" aria-hidden />
                  </Link>
                  <ul className="invisible absolute left-0 top-full w-72 rounded-2xl border border-ink/5 bg-white p-2 opacity-0 shadow-[var(--shadow-soft)] transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                    {item.children.map((c) => (
                      <li key={c.href}>
                        <Link href={c.href} className="block rounded-xl px-4 py-3 text-[0.95rem] text-ink no-underline hover:bg-sand">
                          {c.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ) : (
                <li key={item.href}>
                  <Link href={item.href} className="rounded-full px-4 py-2 text-[0.95rem] text-ink no-underline hover:bg-sand">
                    {item.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          {phone && (
            <a
              href={`tel:${toTel(phone)}`}
              data-track-location="header"
              className="hidden items-center gap-2 text-[0.95rem] font-medium text-ink no-underline hover:text-teal xl:flex"
            >
              <Phone className="size-4 text-bronze" aria-hidden />
              {phone}
            </a>
          )}
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link href="/book">Book Consultation</Link>
          </Button>
          <MobileMenu settings={settings} />
        </div>
      </div>
    </header>
  );
}
