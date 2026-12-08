/**
 * Fallback site settings, copied from the current ktdental.com.vn site.
 *
 * Editors change these in Sanity (Site settings). The values here are only used
 * when Sanity is not configured or a field is empty.
 *
 * TO CONFIRM WITH THE CLINIC (the current site shows three different numbers):
 *  - phones.australia      "+61 2 8766 6697"  (header + "Australia support line")
 *  - phones.australiaAlt   "+61 2 8766 6698"  (shown as "(02) 8766 6698" on a "Call now" link)
 *  - phones.vietnam        "+84 28 5559 9968" (contact page "(028) 5559 9968"; footer tel: link)
 *  - whatsapp.url          https://wa.me/message/AETJQKYOMKDRG1
 */
export const siteConfig = {
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://ktdental.com.vn").replace(/\/$/, ""),
  name: "KT Dental Centre",
  shortName: "KT Dental",
  legalName: "KT Dental Centre™",
  locale: "en_AU",
  description:
    "Australian-standard dentistry in Ho Chi Minh City, in cooperation with TCare Dental Centre®, Sydney. Dental implants, Porcelain T Veneers® and Vietnam dental tourism.",
  phones: {
    australia: { display: "+61 2 8766 6697", tel: "+61287666697" },
    australiaAlt: { display: "(02) 8766 6698", tel: "+61287666698" },
    vietnam: { display: "(028) 5559 9968", tel: "+842855599968" },
  },
  whatsapp: {
    url: "https://wa.me/message/AETJQKYOMKDRG1",
    label: "Chat via WhatsApp",
  },
  email: "admin@ktdental.com.vn",
  address: {
    street: "No. 1 Suong Nguyet Anh Street",
    locality: "Ben Thanh Ward",
    region: "Ho Chi Minh City",
    country: "VN",
    countryName: "Vietnam",
    postalCode: "",
  },
  // Approximate coordinates of 1 Suong Nguyet Anh, District 1. Confirm in Sanity.
  geo: { lat: 10.7712, lng: 106.6923 },
  mapUrl: "https://maps.app.goo.gl/6h8ghE8GAhuqTxBDA",
  hours: {
    label: "Monday to Sunday: 8:00 – 18:00",
    note: "Closed on public holidays",
    opens: "08:00",
    closes: "18:00",
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  },
  licence: {
    operation: "09364/HCM-GPHD",
    issuer: "Ho Chi Minh City Department of Health",
    businessRegistration: "0319347038",
  },
  partner: {
    name: "TCare Dental Centre®",
    url: "https://tcaredental.com.au/",
    offices: [
      { name: "TCare Dental Centre® Campsie", address: "321 Beamish Street, Campsie NSW 2194" },
      { name: "TCare Dental Centre® Villawood", address: "27 Villawood Place, Villawood NSW 2163" },
    ],
  },
  socials: {
    facebook: "https://www.facebook.com/KTDentalCentre/",
    youtube: "https://www.youtube.com/@KTDentalCentre",
    instagram: "https://www.instagram.com/ktdentalcentre/",
  },
  ogImage: "https://ktdental.com.vn/wp-content/uploads/2025/06/Thumbnail-KT-Dental-1.jpg",
  logo: "/logo-kt-dental.svg",
} as const;

export type SiteConfig = typeof siteConfig;

export const mainNav = [
  {
    label: "Services",
    href: "/treatments",
    children: [
      { label: "Dental Implants", href: "/treatments/dental-implants" },
      { label: "T Veneers® - Cosmetic Dentistry", href: "/treatments/porcelain-veneers" },
      { label: "Vietnam Dental Tourism", href: "/dental-tourism-vietnam" },
    ],
  },
  { label: "Our Dentists", href: "/dentists" },
  { label: "Results", href: "/results" },
  { label: "News", href: "/blog" },
  { label: "Contact", href: "/contact" },
] as const;
