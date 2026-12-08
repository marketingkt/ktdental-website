import type { Section, SiteSettings } from "@/sanity/types";
import { Sections } from "@/components/sections/sections";
import { BreadcrumbOnly, PageHeader } from "@/components/page-header";

type Crumb = { name: string; path: string };

/**
 * Renders a page-builder document. If the first section is a hero, the hero holds
 * the H1; otherwise a title band with the page title is shown as the H1.
 */
export function PageBuilderView({
  title,
  sections,
  settings,
  crumbs,
}: {
  title: string;
  sections?: Section[];
  settings: SiteSettings;
  crumbs?: Crumb[];
}) {
  const startsWithHero = sections?.[0]?._type === "heroSection";
  return (
    <>
      {crumbs && (startsWithHero ? <BreadcrumbOnly crumbs={crumbs} /> : <PageHeader title={title} crumbs={crumbs} />)}
      {!crumbs && !startsWithHero && <h1 className="sr-only">{title}</h1>}
      <Sections sections={sections} settings={settings} />
    </>
  );
}
