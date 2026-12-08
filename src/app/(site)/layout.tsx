import { Header } from "@/components/layout/header";
import { TopBar } from "@/components/layout/top-bar";
import { Footer, policySlugs } from "@/components/layout/footer";
import { FloatingBar } from "@/components/layout/floating-bar";
import { Analytics } from "@/components/analytics/analytics";
import { JsonLd } from "@/components/seo/json-ld";
import { dentistJsonLd, websiteJsonLd } from "@/lib/seo";
import { getExistingPageSlugs, getSettings } from "@/sanity/fetch";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, existingPolicies] = await Promise.all([getSettings(), getExistingPageSlugs(policySlugs)]);
  return (
    <>
      <TopBar settings={settings} />
      <Header settings={settings} />
      <main id="content">{children}</main>
      <Footer settings={settings} existingPolicies={existingPolicies} />
      <FloatingBar settings={settings} />
      <JsonLd data={dentistJsonLd(settings)} />
      <JsonLd data={websiteJsonLd()} />
      <Analytics />
    </>
  );
}
