import { readFileSync, writeFileSync } from "node:fs";

const src = "docs/compliance/dga-traceability-matrix.json";
const out = "docs/compliance/dga-traceability-matrix.md";
const statuses = [
  "Not started",
  "In progress",
  "Implemented",
  "Partially aligned",
  "Verified against specification",
  "Blocked",
  "Not applicable",
];
const { note, components } = JSON.parse(readFileSync(src, "utf8"));
const ids = new Set();
for (const c of components) {
  if (ids.has(c.id)) throw new Error(`Duplicate id ${c.id}`);
  ids.add(c.id);
  if (!statuses.includes(c.status)) throw new Error(`${c.id}: unknown status ${c.status}`);
}
const keys = [
  "id",
  "name",
  "classification",
  "status",
  "priority",
  "designFidelity",
  "rtl",
  "accessibility",
  "tests",
  "lastVerified",
];
const md = [
  "# DGA traceability matrix",
  "",
  `Generated from \`${src}\` by \`pnpm matrix\`. Do not edit by hand. ${note}`,
  "",
  `| ${keys.join(" | ")} |`,
  `| ${keys.map(() => "---").join(" | ")} |`,
  ...components.map((c) => `| ${keys.map((k) => c[k] ?? "").join(" | ")} |`),
  "",
  "## Deviations and issues",
  "",
  ...components.flatMap((c) => [...c.deviations, ...c.issues].map((d) => `- ${c.id} ${c.name}: ${d}`)),
  "",
  "## Figma readings",
  "",
  "Values read from the Figma export for components that are not built yet. They are inputs for the build, not claims of alignment.",
  "",
  ...components.flatMap((c) => (c.figmaReadings ?? []).map((r) => `- ${c.id} ${c.name}: ${r}`)),
  "",
].join("\n");
if (process.argv.includes("--check")) {
  if (readFileSync(out, "utf8") !== md)
    throw new Error("Traceability matrix is out of date. Run pnpm matrix.");
} else writeFileSync(out, md);
