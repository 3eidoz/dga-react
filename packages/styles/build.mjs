import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const at = (p) => new URL(p, import.meta.url);
const layers = "@layer dga.tokens, dga.base, dga.components;\n";
const wrap = (layer, css) => `@layer ${layer} {\n${css}}\n`;

await rm(at("./dist"), { recursive: true, force: true });
await mkdir(at("./dist"));

const tokens = await readFile(require.resolve("@dga-react/tokens/css"), "utf8");
const base =
  layers + wrap("dga.tokens", tokens) + wrap("dga.base", await readFile(at("./src/base.css"), "utf8"));
await writeFile(at("./dist/base.css"), base);

let all = base;
for (const name of ["button", "text-input", "alert"]) {
  const css = wrap("dga.components", await readFile(at(`./src/${name}.css`), "utf8"));
  // Per-component files require base.css to be loaded first.
  await writeFile(at(`./dist/${name}.css`), layers + css);
  all += css;
}
await writeFile(at("./dist/index.css"), all);
