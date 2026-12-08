// Converts src/content/seed/dataset.ndjson (Sanity import format) into a JSON
// array that the site bundles as fallback content when Sanity is not configured.
// Runs automatically before `dev` and `build`.
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const src = new URL("../src/content/seed/dataset.ndjson", import.meta.url);
const out = new URL("../src/content/seed/dataset.generated.json", import.meta.url);

const docs = existsSync(src)
  ? readFileSync(src, "utf8")
      .split("\n")
      .filter((l) => l.trim())
      .map((l) => JSON.parse(l))
  : [];

writeFileSync(out, JSON.stringify(docs));
console.log(`[seed] ${docs.length} documents → dataset.generated.json`);
