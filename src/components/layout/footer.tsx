import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { mainNav, siteConfig } from "@/config/site";
import type { SiteSettings } from "@/sanity/types";
import { toTel } from "@/lib/utils";
import { Logo } from "@/components/logo";
import { FacebookIcon, InstagramIcon, WhatsAppIcon, YoutubeIcon } from "@/components/icons";

const POLICY_PAGES = [
  { slug: "privacy-policy", label: "Privacy Policy" },
  { slug: "support-policy", label: "Support Policy" },
  { slug: "payment-policy", label: "Payment Policy" },
];
export const policySlugs = POLICY_PAGES.map((p) => p.slug);

const heading = "mb-4 font-serif text-lg text-champagne";
const link = "text-ivory/80 no-underline hover:text-champagne";

export function Footer({ settings, existingPolicies }: { settings: SiteSettings; existingPolicies: string[] }) {
  const services = mainNav.find((n) => "children" in n);
  const s = settings;
  return (
    <footer className="bg-ink pb-28 text-ivory lg:pb-0">
      <div className="container-site grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo inverted />
          <address className="space-y-3 not-italic text-ivory/80">
            <p className="flex gap-3">
              <MapPin className="mt-1 size-4 shrink-0 text-champagne" aria-hidden />
              <span>
                <strong className="font-medium text-ivory">{siteConfig.legalName}</strong>
                <br />
                {[s.street, s.locality, s.city, "Vietnam"].filter(Boolean).join(", ")}
              </span>
            </p>
            {s.phoneVietnam && (
              <p className="flex gap-3">
                <Phone className="mt-1 size-4 shrink-0 text-champagne" aria-hidden />
                <a href={`tel:${toTel(s.phoneVietnam)}`} data-track-location="footer" className={link}>
                  {s.phoneVietnam}
                </a>
              </p>
            )}
            {s.phoneAustralia && (
              <p className="flex gap-3">
                <Phone className="mt-1 size-4 shrink-0 text-champagne" aria-hidden />
                <span>
                  Hotline:{" "}
                  <a href={`tel:${toTel(s.phoneAustralia)}`} data-track-location="footer" className={link}>
                    {s.phoneAustralia}
                  </a>
                </span>
              </p>
            )}
            {s.email && (
              <p className="flex gap-3">
                <Mail className="mt-1 size-4 shrink-0 text-champagne" aria-hidden />
                <a href={`mailto:${s.email}`} className={link}>
                  {s.email}
                </a>
              </p>
            )}
          </address>
        </div>

        <div>
          <h2 className={heading}>Cooperating Office</h2>
          <p className="mb-2 text-ivory">
            <a href={siteConfig.partner.url} target="_blank" rel="noopener" className={link}>
              {siteConfig.partner.name}
            </a>
          </p>
          <ul className="space-y-2 text-ivory/80">
            {s.partnerOffices?.map((o) => (
              <li key={o.address}>{o.address}</li>
            ))}
          </ul>
          <h2 className={`${heading} mt-8`}>Clinic Hours</h2>
          <p className="flex gap-3 text-ivory/80">
            <Clock className="mt-1 size-4 shrink-0 text-champagne" aria-hidden />
            <span>
              {s.hoursLabel}
              {s.hoursNote && (
                <>
                  <br />
                  {s.hoursNote}
                </>
              )}
              <br />
              <span className="text-sm text-ivory/60">Vietnam time (GMT+7)</span>
            </span>
          </p>
        </div>

        <nav aria-label="Footer">
          <h2 className={heading}>Services</h2>
          <ul className="space-y-2">
            {services && "children" in services &&
              services.children.map((c) => (
                <li key={c.href}>
                  <Link href={c.href} className={link}>
                    {c.label}
                  </Link>
                </li>
              ))}
          </ul>
          <h2 className={`${heading} mt-8`}>About</h2>
          <ul className="space-y-2">
            <li><Link href="/dentists" className={link}>Our Dentists</Link></li>
            <li><Link href="/results" className={link}>Results</Link></li>
            <li><Link href="/blog" className={link}>News</Link></li>
            <li><Link href="/contact" className={link}>Contact</Link></li>
          </ul>
        </nav>

        <div>
          {existingPolicies.length > 0 && (
            <>
              <h2 className={heading}>Policy</h2>
              <ul className="mb-8 space-y-2">
                {POLICY_PAGES.filter((p) => existingPolicies.includes(p.slug)).map((p) => (
                  <li key={p.slug}>
                    <Link href={`/${p.slug}`} className={link}>{p.label}</Link>
                  </li>
                ))}
              </ul>
            </>
          )}
          <h2 className={heading}>Follow</h2>
          <ul className="flex flex-wrap gap-3">
            {s.socials?.facebook && (
              <li><a href={s.socials.facebook} target="_blank" rel="noopener" aria-label="Facebook" className="inline-flex size-11 items-center justify-center rounded-full border border-ivory/20 hover:border-champagne hover:text-champagne"><FacebookIcon className="size-5" /></a></li>
            )}
            {s.socials?.instagram && (
              <li><a href={s.socials.instagram} target="_blank" rel="noopener" aria-label="Instagram" className="inline-flex size-11 items-center justify-center rounded-full border border-ivory/20 hover:border-champagne hover:text-champagne"><InstagramIcon className="size-5" /></a></li>
            )}
            {s.socials?.youtube && (
              <li><a href={s.socials.youtube} target="_blank" rel="noopener" aria-label="YouTube" className="inline-flex size-11 items-center justify-center rounded-full border border-ivory/20 hover:border-champagne hover:text-champagne"><YoutubeIcon className="size-5" /></a></li>
            )}
            {s.whatsappUrl && (
              <li><a href={s.whatsappUrl} target="_blank" rel="noopener noreferrer" data-track-location="footer" aria-label="WhatsApp" className="inline-flex size-11 items-center justify-center rounded-full border border-ivory/20 hover:border-champagne hover:text-champagne"><WhatsAppIcon className="size-5" /></a></li>
            )}
            {s.mapUrl && (
              <li><a href={s.mapUrl} target="_blank" rel="noopener" aria-label="Google Maps" className="inline-flex size-11 items-center justify-center rounded-full border border-ivory/20 hover:border-champagne hover:text-champagne"><MapPin className="size-5" aria-hidden /></a></li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-ivory/10">
        <div className="container-site space-y-2 py-6 text-sm text-ivory/60">
          {s.footerDisclaimer && <p>{s.footerDisclaimer}</p>}
          <p>
            {s.businessRegistration && <>Business Registration Number: {s.businessRegistration}. </>}
            {s.operationLicence && <>Operation Licence: {s.operationLicence} ({siteConfig.licence.issuer}).</>}
          </p>
          <p>© {new Date().getFullYear()} {siteConfig.legalName}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
