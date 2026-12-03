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
for (const name of ["button", "text-input", "alert", "link"]) {
  const css = wrap("msh.components", await source(name));
  // Per-component files require base.css to be loaded first.
  await writeFile(at(`./dist/${name}.css`), layers + css);
  all += css;
}
const textarea = wrap("msh.components", await source("textarea"));
// textarea.css carries the shared field rules so that it works without text-input.css.
await writeFile(
  at("./dist/textarea.css"),
  layers + wrap("msh.components", await source("text-input")) + textarea,
);
all += textarea;
await writeFile(at("./dist/index.css"), all);
