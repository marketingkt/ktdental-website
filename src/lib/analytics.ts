/**
 * Conversion tracking for GA4 and Meta Pixel.
 *
 *  event              GA4 event          Meta Pixel event
 *  booking submitted  generate_lead      Lead
 *  phone click        click_call         Contact {method: "phone"}
 *  WhatsApp click     click_whatsapp     Contact {method: "whatsapp"}
 *
 * In GA4, mark generate_lead, click_call and click_whatsapp as key events.
 */

type Gtag = (...args: unknown[]) => void;
type Fbq = (...args: unknown[]) => void;

declare global {
  interface Window {
    gtag?: Gtag;
    fbq?: Fbq;
    dataLayer?: unknown[];
  }
}

export type ConversionEvent =
  | { name: "booking_submitted"; service?: string; location?: string }
  | { name: "call_click"; phone: string; location?: string }
  | { name: "whatsapp_click"; location?: string };

export function trackConversion(e: ConversionEvent) {
  if (typeof window === "undefined") return;
  const { gtag, fbq } = window;

  switch (e.name) {
    case "booking_submitted":
      gtag?.("event", "generate_lead", { form_name: "booking", service: e.service, location: e.location });
      fbq?.("track", "Lead", { content_name: e.service ?? "booking" });
      break;
    case "call_click":
      gtag?.("event", "click_call", { phone_number: e.phone, location: e.location });
      fbq?.("track", "Contact", { method: "phone" });
      break;
    case "whatsapp_click":
      gtag?.("event", "click_whatsapp", { location: e.location });
      fbq?.("track", "Contact", { method: "whatsapp" });
      break;
  }
}
