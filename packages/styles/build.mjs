import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const at = (p) => new URL(p, import.meta.url);
const layers = "@layer msh.tokens, msh.base, msh.components;\n";
const wrap = (layer, css) => `@layer ${layer} {\n${css}}\n`;

await rm(at("./dist"), { recursive: true, force: true });
await mkdir(at("./dist"));

// Core tokens (primitive and semantic) go in base.css. Component tokens go in the stylesheets that use them (ADR 0013):
// each file gets the groups it references, plus any group those reference in turn.
const core = await readFile(require.resolve("@mashrabiya-ui/tokens/core.css"), "utf8");
const groupsDir = join(dirname(require.resolve("@mashrabiya-ui/tokens/core.css")), "components");
const groupCss = new Map();
for (const file of (await readdir(groupsDir)).filter((f) => f.endsWith(".css"))) {
  groupCss.set(file.slice(0, -4), await readFile(join(groupsDir, file), "utf8"));
}
const declarations = (css) => css.slice(css.indexOf("{") + 1, css.lastIndexOf("}"));
function tokensFor(css) {
  const used = new Set();
  const queue = [css];
  while (queue.length) {
    const text = queue.pop();
    for (const [group, groupSource] of groupCss) {
      if (!used.has(group) && text.includes(`var(--msh-${group}-`)) {
        used.add(group);
        queue.push(groupSource);
      }
    }
  }
  return used;
}
const tokenLayer = (groups) =>
  groups.size === 0
    ? ""
    : wrap(
        "msh.tokens",
        `:where(:root) {${[...groups]
          .sort()
          .map((g) => declarations(groupCss.get(g)))
          .join("")}}\n`,
      );

const baseRules = await readFile(at("./src/base.css"), "utf8");
const baseGroups = tokensFor(baseRules);
const base = layers + wrap("msh.tokens", core) + tokenLayer(baseGroups) + wrap("msh.base", baseRules);
await writeFile(at("./dist/base.css"), base);

let all = base;
const source = (name) => readFile(at(`./src/${name}.css`), "utf8");
for (const name of [
  "button",
  "text-input",
  "alert",
  "notification",
  "icon",
  "toast",
  "link",
  "tag",
  "card",
  "accordion",
  "breadcrumbs",
  "popover",
  "modal",
  "pagination",
  "progress-bar",
  "progress-indicator",
  "file-upload",
  "date-picker",
  "table",
  "radial-stepper",
  "skip-link",
  "footer",
  "tabs",
  "toc",
  "nav-header",
  "second-nav",
  "nav-drawer",
  "slideout",
]) {
  const css = wrap("msh.components", await source(name));
  // Per-component files require base.css to be loaded first.
  await writeFile(at(`./dist/${name}.css`), layers + tokenLayer(tokensFor(css)) + css);
  all += css;
}
// Field components reuse the label and message rules, so each file carries them and works without text-input.css.
const field = wrap("msh.components", await source("text-input"));
for (const name of [
  "textarea",
  "checkbox",
  "radio",
  "rating",
  "search",
  "search-suggestions",
  "dropdown",
  "tooltip",
  "menu",
]) {
  const css = wrap("msh.components", await source(name));
  // Overlay files carry the shared popover rules too; the tooltip needs no field rules.
  const popover = ["dropdown", "tooltip", "menu", "search-suggestions"].includes(name)
    ? wrap("msh.components", await source("popover"))
    : "";
  // The suggestions file carries the base search rules too, so it works without search.css.
  const base_search = name === "search-suggestions" ? wrap("msh.components", await source("search")) : "";
  const body = (["tooltip", "menu"].includes(name) ? "" : field) + popover + base_search + css;
  await writeFile(at(`./dist/${name}.css`), layers + tokenLayer(tokensFor(body)) + body);
  all += css;
}
// index.css is everything: every component token group once, then all the component rules.
await writeFile(at("./dist/index.css"), base + tokenLayer(new Set(groupCss.keys())) + all.slice(base.length));

// Guard for ADR 0013: every --msh-* variable a stylesheet reads must be defined by base.css or by the file itself.
const defined = (css) => new Set([...css.matchAll(/(--msh-[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
const read = (css) => new Set([...css.matchAll(/var\((--msh-[a-z0-9-]+)/g)].map((m) => m[1]));
const baseDefined = defined(base);
for (const file of (await readdir(at("./dist"))).filter((f) => f.endsWith(".css") && f !== "base.css")) {
  const css = await readFile(at(`./dist/${file}`), "utf8");
  const own = file === "index.css" ? new Set() : baseDefined;
  const missing = [...read(css)].filter((name) => !own.has(name) && !defined(css).has(name));
  if (missing.length) throw new Error(`${file} reads undefined variables: ${missing.join(", ")}`);
}
