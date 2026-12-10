// Phase 4 Wave 0 spike (docs/plans/phase4-plan.md section 3). Same method as scripts/spike-wave0.mjs. Measures candidate React Aria entry points the same way
// scripts/size.mjs measures components: minified ES build, React external, gzip. Not part of CI.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { realpathSync } from "node:fs";
import { dirname } from "node:path";
import { build } from "vite";

const root = process.cwd();
// @internationalized/date is not a direct dependency of the components package (pnpm strict), so find it beside React Aria.
const racDir = realpathSync(join(root, "packages/components/node_modules/react-aria-components"));
const storeDir = dirname(racDir); // .../node_modules
const intlDate = join(storeDir, "@internationalized/date");
const dir = join(root, "packages/components/.spike"); // inside the workspace so imports resolve
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });
const dist = `${root}/packages/components/dist/index.js`;
const KEEP = /\/(en-US|ar-AE)\.m?js$/;

const stripLocales = {
  name: "strip-locales",
  enforce: "pre",
  transform(_code, id) {
    if (/\/intl\/[a-z]{2,3}(-[A-Za-z]+)?\.m?js$/.test(id) && !KEEP.test(id))
      return { code: "export default {};", map: null };
  },
};

async function size(name, source, { strip = false } = {}) {
  const entry = join(dir, `${name}${strip ? "-strip" : ""}.js`);
  writeFileSync(entry, source);
  const out = await build({
    logLevel: "silent",
    configFile: false,
    plugins: strip ? [stripLocales] : [],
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
  return gzipSync(code).length;
}

const RAC = (names) => `export { ${names.join(", ")} } from "react-aria-components";`;
const dropdown = `export { DropdownInput } from "${dist}";`;
const candidates = {
  "Toast (UNSTABLE_ToastRegion, Toast, queue)": RAC([
    "UNSTABLE_ToastRegion",
    "UNSTABLE_Toast",
    "UNSTABLE_ToastContent",
    "UNSTABLE_ToastQueue",
    "Button",
    "Text",
  ]),
  "SearchField (plain search form)": RAC(["SearchField", "Input", "Label", "Button", "Text"]),
  "SearchField + Autocomplete + ListBox (suggestions)": RAC([
    "SearchField",
    "Input",
    "Label",
    "Button",
    "Autocomplete",
    "ListBox",
    "ListBoxItem",
    "Popover",
  ]),
  "ComboBox (what Combobox would use)": RAC([
    "ComboBox",
    "Input",
    "Label",
    "Button",
    "ListBox",
    "ListBoxItem",
    "Popover",
  ]),
  "RadioGroup (Rating as radios)": RAC(["RadioGroup", "Radio", "Label"]),
  "Slider (Rating as slider, reference)": RAC([
    "Slider",
    "SliderTrack",
    "SliderThumb",
    "SliderOutput",
    "Label",
  ]),
  "ProgressBar (reference: Loading)": RAC(["ProgressBar"]),
};

const rows = [];
const base = {
  raw: await size("baseline", dropdown),
  strip: await size("baseline", dropdown, { strip: true }),
};
rows.push(["DropdownInput alone", base.raw, base.strip, null, null]);
for (const [label, src] of Object.entries(candidates)) {
  const key = label.replace(/\W+/g, "-");
  const alone = await size(`${key}-alone`, src);
  const aloneS = await size(`${key}-alone`, src, { strip: true });
  const both = await size(`${key}-plus`, `${dropdown}\n${src}`);
  const bothS = await size(`${key}-plus`, `${dropdown}\n${src}`, { strip: true });
  rows.push([label, alone, aloneS, both - base.raw, bothS - base.strip]);
}
rmSync(dir, { recursive: true, force: true });

const kb = (n) => (n == null ? "" : (n / 1000).toFixed(1));
console.log(
  "| Candidate | Alone, gzip kB | Alone, en and ar only | Added to DropdownInput | Added, en and ar only |",
);
console.log("| --- | --- | --- | --- | --- |");
for (const [label, a, as, p, ps] of rows)
  console.log(`| ${label} | ${kb(a)} | ${kb(as)} | ${kb(p)} | ${kb(ps)} |`);
