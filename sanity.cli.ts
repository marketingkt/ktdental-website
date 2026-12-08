import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
  api: {
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "u934j81h",
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  },
  // Hosted Studio name: https://ktdental.sanity.studio (change if taken)
  studioHost: "ktdental",
});
