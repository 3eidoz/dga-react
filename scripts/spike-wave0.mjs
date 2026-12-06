// Wave 0 spike (docs/plans/phase3-plan.md section 5). Measures candidate React Aria entry points the same way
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
  "Select (what DropdownInput uses)": RAC([
    "Select",
    "SelectValue",
    "ListBox",
    "ListBoxItem",
    "Popover",
    "Button",
  ]),
  Popover: RAC(["Popover", "DialogTrigger"]),
  "Dialog and Modal": RAC(["DialogTrigger", "Modal", "ModalOverlay", "Dialog", "Heading"]),
  Menu: RAC(["MenuTrigger", "Menu", "MenuItem", "Popover"]),
  Tabs: RAC(["Tabs", "TabList", "Tab", "TabPanel"]),
  Tooltip: RAC(["TooltipTrigger", "Tooltip"]),
  "Date picker (Gregorian)": RAC([
    "DatePicker",
    "DateInput",
    "DateSegment",
    "Calendar",
    "CalendarGrid",
    "CalendarGridHeader",
    "CalendarHeaderCell",
    "CalendarGridBody",
    "CalendarCell",
    "Dialog",
    "Popover",
    "Button",
    "Group",
    "Label",
    "Heading",
  ]),
  "Date picker + Umm al-Qura":
    RAC([
      "DatePicker",
      "DateInput",
      "DateSegment",
      "Calendar",
      "CalendarGrid",
      "CalendarGridHeader",
      "CalendarHeaderCell",
      "CalendarGridBody",
      "CalendarCell",
      "Dialog",
      "Popover",
      "Button",
      "Group",
      "Label",
      "Heading",
      "I18nProvider",
    ]) +
    `\nexport { createCalendar, IslamicUmalquraCalendar, CalendarDate, parseDate } from "${intlDate}/dist/index.mjs";`,
  "Table (RAC)": RAC(["Table", "TableHeader", "Column", "TableBody", "Row", "Cell"]),
  FileTrigger: RAC(["FileTrigger"]),
  DropZone: RAC(["DropZone"]),
  ProgressBar: RAC(["ProgressBar"]),
  "Disclosure (reference: Accordion)": RAC([
    "Disclosure",
    "DisclosurePanel",
    "DisclosureGroup",
    "Button",
    "Heading",
  ]),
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
const page =
  `export { Button, TextInput, DropdownInput } from "${dist}";\n` +
  RAC([
    "DialogTrigger",
    "Modal",
    "ModalOverlay",
    "Dialog",
    "Tabs",
    "TabList",
    "Tab",
    "TabPanel",
    "MenuTrigger",
    "Menu",
    "MenuItem",
    "Popover",
    "DatePicker",
    "DateInput",
    "DateSegment",
    "Calendar",
    "CalendarGrid",
    "CalendarCell",
    "Tooltip",
    "TooltipTrigger",
  ]);
const pageRaw = await size("page", page),
  pageStrip = await size("page", page, { strip: true });
rmSync(dir, { recursive: true, force: true });

const kb = (n) => (n == null ? "" : (n / 1000).toFixed(1));
console.log(
  "| Entry | alone (kB gzip) | alone, strings stripped | over DropdownInput | over DropdownInput, stripped |",
);
console.log("| --- | --- | --- | --- | --- |");
for (const r of rows) console.log(`| ${r[0]} | ${kb(r[1])} | ${kb(r[2])} | ${kb(r[3])} | ${kb(r[4])} |`);
console.log(
  `| Page: Button, TextInput, DropdownInput, Modal, Tabs, Menu, DatePicker, Tooltip | ${kb(pageRaw)} | ${kb(pageStrip)} | | |`,
);
