"use client";

import { useState } from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { Menu, X } from "lucide-react";
import { mainNav } from "@/config/site";
import type { SiteSettings } from "@/sanity/types";
import { toTel } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function MobileMenu({ settings }: { settings: SiteSettings }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button className="inline-flex size-11 items-center justify-center rounded-full text-ink hover:bg-sand lg:hidden" aria-label="Open menu">
          <Menu className="size-6" aria-hidden />
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/40" />
        <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex w-[88%] max-w-sm flex-col bg-ivory p-6 shadow-xl focus:outline-none">
          <div className="flex items-center justify-between">
            <Dialog.Title className="font-serif text-xl">Menu</Dialog.Title>
            <Dialog.Close className="inline-flex size-11 items-center justify-center rounded-full hover:bg-sand" aria-label="Close menu">
              <X className="size-6" aria-hidden />
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">Site navigation</Dialog.Description>
          <nav aria-label="Mobile" className="mt-6 flex-1 overflow-y-auto">
            <ul className="space-y-1">
              {mainNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} onClick={close} className="block rounded-xl px-3 py-3 text-lg text-ink no-underline hover:bg-sand">
                    {item.label}
                  </Link>
                  {"children" in item && (
                    <ul className="mb-2 ml-3 border-l border-champagne pl-3">
                      {item.children.map((c) => (
                        <li key={c.href}>
                          <Link href={c.href} onClick={close} className="block rounded-xl px-3 py-2.5 text-base text-graphite no-underline hover:bg-sand">
                            {c.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <div className="space-y-3 border-t border-ink/10 pt-5">
            <Button asChild className="w-full">
              <Link href="/book" onClick={close}>Book Consultation</Link>
            </Button>
            {settings.phoneAustralia && (
              <Button asChild variant="secondary" className="w-full">
                <a href={`tel:${toTel(settings.phoneAustralia)}`} data-track-location="mobile-menu">
                  Call {settings.phoneAustralia}
                </a>
              </Button>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
