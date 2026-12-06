// Bundle size report and budgets. Budgets live in scripts/size-budgets.json (docs/plans/phase3-plan.md section 5).
//
//   pnpm size                       report and check budgets (exit 1 on a failure)
//   pnpm size -- --suggest          print a budgets file for the current sizes (+5% headroom), write nothing
//   pnpm size -- --json out.json    also write the measured numbers
//   pnpm size -- --compare old.json also print the change from an earlier --json file
//
// Sizes are gzip bytes. Component sizes include dependencies and exclude React: each export is built alone through the
// package entry (so a barrel file that defeats tree shaking shows up here), and again together with the baseline
// component to get the increment a consumer who already has the baseline pays.
import { mkdtempSync, readFileSync, readdirSync, writeFileSync, appendFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
import { build } from "vite";

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);

const root = process.cwd();
const distIndex = `${root}/packages/components/dist/index.js`;
const budgets = JSON.parse(readFileSync(new URL("./size-budgets.json", import.meta.url), "utf8"));
const kb = (n) => `${(n / 1000).toFixed(1)} kB`;
const gz = (buffer) => gzipSync(buffer).length;

// Stylesheets
const stylesDir = "packages/styles/dist";
const cssSize = (file) => gz(readFileSync(join(stylesDir, file)));
const css = {
  index: cssSize("index.css"),
  base: cssSize("base.css"),
  files: Object.fromEntries(
    readdirSync(stylesDir)
      .filter((f) => f.endsWith(".css") && f !== "index.css" && f !== "base.css")
      .map((f) => [f, cssSize(f)]),
  ),
};
const componentCount = Object.keys(css.files).length;
const perComponent = Math.round((css.index - css.base) / componentCount);

// Components
const dir = mkdtempSync(join(tmpdir(), "msh-size-"));
let counter = 0;
async function bundle(source) {
  const entry = join(dir, `entry-${counter++}.js`);
  writeFileSync(entry, source);
  const out = await build({
    logLevel: "silent",
    configFile: false,
    define: { "process.env.NODE_ENV": '"production"' },
    build: {
      write: false,
      minify: true,
      lib: { entry, formats: ["es"] },
      rolldownOptions: { external: [/^react($|\/)/, /^react-dom($|\/)/] },
    },
  });
  const code = [out]
    .flat()[0]
    .output.map((o) => ("code" in o ? o.code : ""))
    .join("");
  return gz(Buffer.from(code));
}
const from = (...names) => `export { ${names.join(", ")} } from "${distIndex}";`;

const exportsList = Object.keys(await import(pathToFileURL(distIndex).href)).sort();
const baselineName = budgets.baseline;
const baselineSize = await bundle(from(baselineName));
const rows = [];
for (const name of exportsList) {
  const alone = name === baselineName ? baselineSize : await bundle(from(name));
  const both = name === baselineName ? baselineSize : await bundle(from(baselineName, name));
  rows.push({ name, alone, increment: both - baselineSize });
}

// Report
console.log(
  `styles/index.css  ${kb(css.index)} gzip (fixed ${kb(css.base)}, ${componentCount} components at about ${kb(perComponent)} each)`,
);
for (const [file, size] of Object.entries(css.files)) console.log(`  ${file.padEnd(18)} ${kb(size)}`);
console.log(
  `\ncomponents (gzip including dependencies; increment is over ${baselineName}, ${kb(baselineSize)})`,
);
for (const row of rows) {
  console.log(
    `  ${row.name.padEnd(18)} ${kb(row.alone).padStart(9)}   +${kb(row.increment).padStart(8)} over ${baselineName}`,
  );
}

// Optional comparison with an earlier run
const result = { css, perComponent, baseline: baselineName, rows };
const comparePath = option("--compare");
if (comparePath) {
  const old = JSON.parse(readFileSync(comparePath, "utf8"));
  const before = Object.fromEntries(old.rows.map((r) => [r.name, r.alone]));
  console.log(`\nchange since ${comparePath}`);
  const change = (label, now, then) => {
    if (then == null) console.log(`  ${label.padEnd(18)} new, ${kb(now)}`);
    else if (now !== then)
      console.log(`  ${label.padEnd(18)} ${now > then ? "+" : "-"}${Math.abs(now - then)} B`);
  };
  change("index.css", css.index, old.css.index);
  for (const row of rows) change(row.name, row.alone, before[row.name]);
}
if (option("--json")) writeFileSync(option("--json"), JSON.stringify(result, null, 2));

// Suggestion for a budgets file: current sizes plus 5%, rounded up to 100 B. Never written automatically.
if (flag("--suggest")) {
  const up = (n) => Math.ceil((n * 1.05) / 100) * 100;
  const suggestion = {
    ...budgets,
    css: {
      indexMaxGzip: budgets.css.indexMaxGzip,
      baseMaxGzip: up(css.base),
      perFileMaxGzip: up(Math.max(...Object.values(css.files))),
    },
    components: Object.fromEntries(
      rows.map((r) => [r.name, { maxGzip: up(r.alone), maxIncrement: Math.max(up(r.increment), 100) }]),
    ),
  };
  console.log(`\n${JSON.stringify(suggestion, null, 2)}`);
  process.exit(0);
}

// Budgets
const failures = [];
const check = (label, actual, max) => {
  if (max == null) failures.push(`${label}: no budget set`);
  else if (actual > max) failures.push(`${label}: ${actual} B is over the budget of ${max} B`);
};
check("styles/index.css", css.index, budgets.css.indexMaxGzip);
check("styles/base.css (tokens and base rules)", css.base, budgets.css.baseMaxGzip);
for (const [file, size] of Object.entries(css.files))
  check(`styles/${file}`, size, budgets.css.perFileMaxGzip);
for (const row of rows) {
  const budget = budgets.components[row.name];
  if (!budget) {
    failures.push(`${row.name}: exported but has no entry in scripts/size-budgets.json`);
    continue;
  }
  check(`${row.name} (alone)`, row.alone, budget.maxGzip);
  check(`${row.name} (increment over ${baselineName})`, row.increment, budget.maxIncrement);
}
for (const name of Object.keys(budgets.components)) {
  if (!exportsList.includes(name))
    failures.push(`${name}: has a budget but is not exported any more; remove it`);
}

if (process.env.GITHUB_STEP_SUMMARY && existsSync(process.env.GITHUB_STEP_SUMMARY)) {
  const lines = [
    "### Bundle sizes (gzip)",
    "",
    "| Export | Alone | Over " + baselineName + " |",
    "| --- | --- | --- |",
  ];
  for (const row of rows) lines.push(`| ${row.name} | ${kb(row.alone)} | ${kb(row.increment)} |`);
  lines.push("", `styles/index.css: ${kb(css.index)} of ${kb(budgets.css.indexMaxGzip)}`);
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join("\n") + "\n");
}

if (failures.length > 0) {
  console.error(`\n${failures.length} size budget failure${failures.length === 1 ? "" : "s"}:`);
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}
console.log(`\nAll size budgets met (${rows.length} exports, ${componentCount} stylesheets).`);
