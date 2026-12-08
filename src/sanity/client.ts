import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId, isSanityConfigured, studioUrl } from "./env";

export const client = isSanityConfigured
  ? createClient({
      projectId,
      dataset,
      apiVersion,
      useCdn: true,
      perspective: "published",
      stega: { studioUrl },
    })
  : null;
