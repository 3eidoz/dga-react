import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const at = (p) => new URL(p, import.meta.url);
const layers = "@layer msh.tokens, msh.base, msh.components;\n";
const wrap = (layer, css) => `@layer ${layer} {\n${css}}\n`;

await rm(at("./dist"), { recursive: true, force: true });
await mkdir(at("./dist"));

const tokens = await readFile(require.resolve("@mashrabiya-ui/tokens/css"), "utf8");
const base =
  layers + wrap("msh.tokens", tokens) + wrap("msh.base", await readFile(at("./src/base.css"), "utf8"));
await writeFile(at("./dist/base.css"), base);

let all = base;
const source = (name) => readFile(at(`./src/${name}.css`), "utf8");
for (const name of [
  "button",
  "text-input",
  "alert",
  "link",
  "tag",
  "card",
  "accordion",
  "breadcrumbs",
  "popover",
  "modal",
  "pagination",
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
  await writeFile(at(`./dist/${name}.css`), layers + css);
  all += css;
}
// Field components reuse the label and message rules, so each file carries them and works without text-input.css.
const field = wrap("msh.components", await source("text-input"));
for (const name of ["textarea", "checkbox", "radio", "dropdown", "tooltip", "menu"]) {
  const css = wrap("msh.components", await source(name));
  // Overlay files carry the shared popover rules too; the tooltip needs no field rules.
  const popover = ["dropdown", "tooltip", "menu"].includes(name)
    ? wrap("msh.components", await source("popover"))
    : "";
  await writeFile(
    at(`./dist/${name}.css`),
    layers + (["tooltip", "menu"].includes(name) ? "" : field) + popover + css,
  );
  all += css;
}
await writeFile(at("./dist/index.css"), all);
