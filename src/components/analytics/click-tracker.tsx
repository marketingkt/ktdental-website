"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { trackConversion } from "@/lib/analytics";

/**
 * One delegated listener tracks every phone and WhatsApp link on the site,
 * including links inside CMS rich text. Add data-track-location="..." to a link
 * to say where it was clicked (e.g. "floating-bar", "header").
 */
export function ClickTracker() {
  const pathname = usePathname();
  const firstView = useRef(true);

  useEffect(() => {
    function onClick(ev: MouseEvent) {
      const a = (ev.target as Element | null)?.closest?.("a");
      if (!a) return;
      const href = a.getAttribute("href") ?? "";
      const location = a.dataset.trackLocation ?? window.location.pathname;
      if (href.startsWith("tel:")) {
        trackConversion({ name: "call_click", phone: href.slice(4), location });
      } else if (/wa\.me|whatsapp\.com/i.test(href)) {
        trackConversion({ name: "whatsapp_click", location });
      }
    }
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  // Client-side navigations: the first page view is sent by the snippets themselves
  useEffect(() => {
    if (firstView.current) {
      firstView.current = false;
      return;
    }
    window.fbq?.("track", "PageView");
    window.gtag?.("event", "page_view", { page_path: pathname, page_location: window.location.href });
  }, [pathname]);

  return null;
}
