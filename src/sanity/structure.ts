import type { StructureResolver } from "sanity/structure";

export const structure: StructureResolver = (S) =>
  S.list()
    .title("KT Dental")
    .items([
      S.listItem()
        .title("Site settings")
        .id("siteSettings")
        .child(S.document().schemaType("siteSettings").documentId("siteSettings")),
      S.divider(),
      S.documentTypeListItem("page").title("Pages"),
      S.documentTypeListItem("service").title("Services"),
      S.documentTypeListItem("doctor").title("Doctors"),
      S.documentTypeListItem("priceItem").title("Prices"),
      S.documentTypeListItem("beforeAfterCase").title("Before & after"),
      S.documentTypeListItem("faq").title("FAQs"),
      S.divider(),
      S.documentTypeListItem("post").title("News / blog"),
      S.documentTypeListItem("category").title("Categories"),
    ]);
