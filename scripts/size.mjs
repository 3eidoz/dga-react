import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { build } from "vite";

const css = readFileSync("packages/styles/dist/index.css");
console.log(`styles/index.css  ${css.length} B raw, ${gzipSync(css).length} B gzip`);
for (const name of readdirSync("packages/components/dist").filter((f) => f.endsWith(".js"))) {
  console.log(
    `components/${name}  ${gzipSync(readFileSync(`packages/components/dist/${name}`)).length} B gzip (own code)`,
  );
}
// Real consumer cost, including dependencies but excluding React.
const dir = mkdtempSync(join(tmpdir(), "msh-size-"));
for (const name of [
  "Accordion",
  "Alert",
  "Card",
  "BreadcrumbItem",
  "Breadcrumbs",
  "Button",
  "Checkbox",
  "CheckboxGroup",
  "DropdownInput",
  "Link",
  "RadioGroup",
  "Tag",
  "TextInput",
  "Textarea",
]) {
  const entry = join(dir, `${name}.js`);
  writeFileSync(entry, `export { ${name} } from "${process.cwd()}/packages/components/dist/index.js";`);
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
  console.log(`import { ${name} }  ${gzipSync(code).length} B gzip including dependencies`);
}
