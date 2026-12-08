import type { SiteSettings } from "@/sanity/types";
import { siteConfig } from "@/config/site";

export const settings: SiteSettings = {
  clinicName: siteConfig.name,
  phoneAustralia: siteConfig.phones.australia.display,
  phoneAustraliaAlt: siteConfig.phones.australiaAlt.display,
  phoneVietnam: siteConfig.phones.vietnam.display,
  whatsappUrl: siteConfig.whatsapp.url,
  email: siteConfig.email,
  street: siteConfig.address.street,
  locality: siteConfig.address.locality,
  city: siteConfig.address.region,
  mapUrl: siteConfig.mapUrl,
  geo: siteConfig.geo,
  hoursLabel: siteConfig.hours.label,
  hoursNote: siteConfig.hours.note,
  partnerOffices: [...siteConfig.partner.offices],
  socials: { ...siteConfig.socials },
  operationLicence: siteConfig.licence.operation,
  businessRegistration: siteConfig.licence.businessRegistration,
};
