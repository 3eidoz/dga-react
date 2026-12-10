#!/usr/bin/env node
// Generates one ES module per exported icon under packages/assets/dist/icons, so a consumer imports only the icons
// it uses and a bundler drops the rest. Runs on every `pnpm build`. Restricted icons that are not installed are skipped.
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const pkg = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "packages", "assets");
const manifest = JSON.parse(readFileSync(join(pkg, "manifest.json"), "utf8"));
const out = join(pkg, "dist", "icons");
rmSync(join(pkg, "dist"), { recursive: true, force: true });

const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
let count = 0;
for (const a of manifest.assets) {
  if (a.type !== "icon" || a.format !== "svg") continue;
  const file = join(pkg, a.path);
  if (!existsSync(file)) continue;
  const paths = [...readFileSync(file, "utf8").matchAll(/<path\b[^>]*\/>/g)].map(([tag]) => {
    const p = { d: attr(tag, "d") };
    if (attr(tag, "fill-rule") === "evenodd") p.evenodd = true;
    if (attr(tag, "fill")) p.fill = attr(tag, "fill");
    if (attr(tag, "opacity")) p.opacity = Number(attr(tag, "opacity"));
    return p;
  });
  const data = { id: a.id, width: a.width, height: a.height, directional: a.directional, paths };
  const target = join(out, a.variant, `${a.slug}.js`);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, `export default ${JSON.stringify(data)};\n`);
  count++;
}
// The Storybook asset browser serves manifest.json from here, apart from the icon modules.
mkdirSync(join(pkg, "dist", "browser"), { recursive: true });
copyFileSync(join(pkg, "manifest.json"), join(pkg, "dist", "browser", "manifest.json"));
console.log(`assets: generated ${count} icon modules`);
