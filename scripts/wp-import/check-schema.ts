/**
 * Checks src/content/seed/dataset.ndjson against the Sanity schema: every document
 * type, object _type and field name must exist in src/sanity/schemaTypes.
 * Run: npx tsx scripts/wp-import/check-schema.ts
 */
import { readFileSync } from "node:fs";
import { schemaTypes } from "../../src/sanity/schemaTypes";

type Field = { name: string; type: string; of?: { type: string; name?: string; fields?: Field[] }[]; fields?: Field[] };
type TypeDef = { name: string; type: string; fields?: Field[]; of?: Field["of"] };

const types = new Map<string, TypeDef>();
for (const t of schemaTypes as unknown as TypeDef[]) types.set(t.name, t);

const BUILTIN_FIELDS: Record<string, string[]> = {
  image: ["asset", "hotspot", "crop", "_sanityAsset"],
  slug: ["current"],
  reference: ["_ref", "_weak"],
  block: ["children", "style", "markDefs", "listItem", "level"],
  span: ["text", "marks"],
  link: ["href"],
  geopoint: ["lat", "lng", "alt"],
};
const META = new Set(["_id", "_type", "_key", "_rev", "_createdAt", "_updatedAt"]);
const errors: string[] = [];

function fieldsOf(typeName: string, inline?: Field[]): { fields: Field[]; base: string } {
  if (inline) return { fields: inline, base: "object" };
  const t = types.get(typeName);
  if (!t) return { fields: [], base: typeName };
  if (types.has(t.type)) {
    const parent = fieldsOf(t.type);
    return { fields: [...parent.fields, ...(t.fields ?? [])], base: parent.base };
  }
  return { fields: t.fields ?? [], base: t.type };
}

function check(value: unknown, typeName: string, path: string, inline?: Field[]) {
  if (value === null || typeof value !== "object") return;
  if (Array.isArray(value)) {
    const def = types.get(typeName);
    const allowed = (def?.of ?? []).map((m) => m.name ?? m.type);
    for (const [i, item] of value.entries()) {
      const it = (item as { _type?: string })._type;
      if (!it) continue;
      if (allowed.length && !allowed.includes(it) && !(it === "block" && allowed.includes("block")))
        errors.push(`${path}[${i}]: _type "${it}" not allowed (allowed: ${allowed.join(", ")})`);
      const member = def?.of?.find((m) => (m.name ?? m.type) === it);
      check(item, it, `${path}[${i}]`, member?.fields);
    }
    return;
  }
  const obj = value as Record<string, unknown>;
  const { fields, base } = fieldsOf(typeName, inline);
  const builtin = [...(BUILTIN_FIELDS[base] ?? []), ...(BUILTIN_FIELDS[typeName] ?? [])];
  for (const [k, v] of Object.entries(obj)) {
    if (META.has(k) || builtin.includes(k)) {
      if (typeName === "block" && k === "children") for (const c of v as object[]) check(c, "span", `${path}.children`);
      continue;
    }
    const f = fields.find((x) => x.name === k);
    if (!f) {
      errors.push(`${path}: unknown field "${k}" on type "${typeName}"`);
      continue;
    }
    if (f.type === "array") {
      const allowed = (f.of ?? []).map((m) => m.name ?? m.type);
      for (const [i, item] of (v as object[]).entries()) {
        const it = (item as { _type?: string })._type;
        if (typeof item !== "object") continue;
        if (it && !allowed.includes(it) && !(f.of ?? []).some((m) => m.type === "reference" && it === "reference"))
          errors.push(`${path}.${k}[${i}]: _type "${it}" not allowed (allowed: ${allowed.join(", ")})`);
        const member = (f.of ?? []).find((m) => (m.name ?? m.type) === it);
        check(item, it ?? member?.type ?? "", `${path}.${k}[${i}]`, member?.fields);
      }
    } else if (f.type === "object") {
      check(v, k, `${path}.${k}`, f.fields);
    } else {
      check(v, f.type, `${path}.${k}`);
    }
  }
}

const lines = readFileSync("src/content/seed/dataset.ndjson", "utf8").trim().split("\n");
for (const line of lines) {
  const doc = JSON.parse(line);
  if (!types.has(doc._type)) errors.push(`${doc._id}: unknown document type ${doc._type}`);
  check(doc, doc._type, doc._id);
}
console.log(`${lines.length} documents checked, ${errors.length} problems`);
for (const e of errors) console.log(" -", e);
process.exit(errors.length ? 1 : 0);
