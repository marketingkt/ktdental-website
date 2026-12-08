import type { Faq, Section, SiteSettings } from "@/sanity/types";
import { JsonLd } from "@/components/seo/json-ld";
import { faqJsonLd } from "@/lib/seo";
import { Hero } from "./hero";
import { TextImage } from "./text-image";
import { FeatureGrid } from "./feature-grid";
import { Steps } from "./steps";
import { Stats } from "./stats";
import { CtaBanner } from "./cta-banner";
import { Faq as FaqSection } from "./faq";
import { Booking } from "./booking";
import { Contact } from "./contact";
import { CasesList, DoctorsList, PostsList, PricingList, ServicesList } from "./lists";

/** Renders a page-builder `sections[]` array from Sanity and the page's FAQPage JSON-LD. */
export function Sections({ sections, settings }: { sections?: Section[]; settings: SiteSettings }) {
  if (!sections?.length) return null;
  const wa = settings.whatsappUrl;
  const faqs = sections.flatMap((s) => (s._type === "faqSection" ? (s.faqs ?? []) : [])).filter(Boolean) as Faq[];

  return (
    <>
      {sections.map((s, i) => {
        switch (s._type) {
          case "heroSection":
            return <Hero key={s._key} {...s} whatsappUrl={wa} isFirst={i === 0} />;
          case "textImageSection":
            return <TextImage key={s._key} {...s} whatsappUrl={wa} />;
          case "featureGridSection":
            return <FeatureGrid key={s._key} {...s} whatsappUrl={wa} />;
          case "stepsSection":
            return <Steps key={s._key} {...s} />;
          case "statsSection":
            return <Stats key={s._key} {...s} />;
          case "ctaSection":
            return <CtaBanner key={s._key} {...s} whatsappUrl={wa} />;
          case "faqSection":
            return <FaqSection key={s._key} {...s} />;
          case "doctorsSection":
            return <DoctorsList key={s._key} {...s} />;
          case "casesSection":
            return <CasesList key={s._key} {...s} />;
          case "servicesSection":
            return <ServicesList key={s._key} {...s} />;
          case "postsSection":
            return <PostsList key={s._key} {...s} />;
          case "bookingSection":
            return <Booking key={s._key} {...s} />;
          case "contactSection":
            return <Contact key={s._key} {...s} settings={settings} />;
          case "pricingSection":
            return <PricingList key={s._key} {...s} />;
          default:
            return null;
        }
      })}
      <JsonLd data={faqJsonLd(faqs)} />
    </>
  );
}
