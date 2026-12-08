/** Renders schema.org JSON-LD. `<` is escaped so CMS text cannot close the script tag. */
export function JsonLd({ data }: { data: object | null | undefined }) {
  if (!data) return null;
  const json = JSON.stringify(data, (_k, v) => (v === undefined || v === null ? undefined : v)).replace(
    /</g,
    "\\u003c",
  );
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
