#!/usr/bin/env node
// Verifies the committed asset library without the Figma files: the manifest matches the files, nothing restricted
// or original is tracked by Git, and every committed asset has a license decision. Runs in `pnpm check` and CI.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const pkg = join(root, "packages", "assets");
const manifest = JSON.parse(readFileSync(join(pkg, "manifest.json"), "utf8"));
const errors = [];
const fail = (msg) => errors.push(msg);

// Git rules: no original .fig files, nothing from the restricted folder.
const tracked = execFileSync("git", ["ls-files"], { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 })
  .split("\n")
  .filter(Boolean);
for (const f of tracked) {
  if (f.endsWith(".fig")) fail(`tracked .fig file: ${f}`);
  if (f.startsWith("packages/assets/restricted/")) fail(`tracked restricted asset: ${f}`);
}

const ids = new Set();
const listed = new Set(["manifest.json", "licenses.json", "icon-data.d.ts", "package.json"]);
for (const a of manifest.assets) {
  if (ids.has(a.id)) fail(`duplicate id ${a.id}`);
  ids.add(a.id);
  if (!a.license || a.license === "unknown")
    if (a.status === "available") fail(`${a.id} is committed without a license decision`);
  if (a.status === "available") {
    if (!a.path || a.path.startsWith("restricted/")) fail(`${a.id} is available but its path is ${a.path}`);
    const file = join(pkg, a.path ?? "");
    if (!a.path || !existsSync(file)) fail(`${a.id} is missing: ${a.path}`);
    else {
      listed.add(a.path);
      if (statSync(file).size !== a.bytes)
        fail(`${a.id} size differs from the manifest (${statSync(file).size} vs ${a.bytes})`);
    }
  } else if (a.status === "restricted") {
    if (!a.path?.startsWith("restricted/"))
      fail(`${a.id} is restricted but its path is outside restricted/: ${a.path}`);
  } else if (a.status !== "unavailable") fail(`${a.id} has an unknown status ${a.status}`);
}
for (const [from, to] of Object.entries(manifest.aliases ?? {}))
  if (!ids.has(to)) fail(`alias ${from} points to missing ${to}`);

// Files the manifest does not know about. Generated extras (font CSS, license texts) are allowed.
const extra = (p) => p === "fonts/fonts.css" || /^fonts\/[^/]+\/OFL\.txt$/.test(p);
const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? e.name === "restricted" || e.name === "dist" || e.name === "node_modules"
        ? []
        : walk(join(dir, e.name))
      : [join(dir, e.name)],
  );
for (const file of walk(pkg)) {
  const rel = relative(pkg, file);
  if (!listed.has(rel) && !extra(rel)) fail(`file not in the manifest: ${rel}`);
}

if (errors.length) {
  console.error(`assets:check failed (${errors.length}):\n- ${errors.slice(0, 30).join("\n- ")}`);
  process.exit(1);
}
const c = manifest.counts;
console.log(
  `assets:check ok: ${c.total} assets (${c.available} available, ${c.restricted} restricted), no .fig or restricted file tracked.`,
);
