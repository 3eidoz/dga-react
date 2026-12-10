#!/usr/bin/env node
// Extracts the DGA assets from the local Figma files into packages/assets and regenerates the manifest.
//
//   node --max-old-space-size=8192 scripts/dga-assets/sync.mjs [--dry-run] [--force] [--only <text>] [--allow-breaking] [--source <dir>]
//
// --dry-run         read and compare, write nothing
// --force           re-read every .fig file, even when it has not changed since the last run
// --only <text>    read only the .fig files whose name contains the text (the others keep their assets)
// --allow-breaking  accept removed or renamed assets (they are otherwise reported and nothing is written)
// --source <dir>    where the .fig files are; default $DGA_FIGMA_DIR or ~/Downloads/DGA/figma
//
// The .fig files are read in place and never copied into the repository (they are git-ignored).
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { decodeCanvas, unzipFig } from "./fig.mjs";
import { fontRecords, localFontRecords } from "./fonts.mjs";
import { extractIcons } from "./icons.mjs";
import { extractImages } from "./images.mjs";
import { keywordsFor } from "./keywords.mjs";
import { licenseFor, loadLicenses } from "./licensing.mjs";
import { extractLogos } from "./logos.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const pkg = join(root, "packages", "assets");
const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const dryRun = flag("--dry-run");
const force = flag("--force");
const only = option("--only");
const allowBreaking = flag("--allow-breaking");
const sourceDir =
  option("--source") ?? process.env.DGA_FIGMA_DIR ?? join(homedir(), "Downloads", "DGA", "figma");

const sha = (data) => createHash("sha1").update(data).digest("hex").slice(0, 12);
const slug = (s) =>
  s
    .normalize("NFKD")
    .replace(/[^\w\s&-]/g, "")
    .replace(/&/g, " and ")
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

// An icon that points left or right changes meaning in a right-to-left page, so consumers mirror it there.
const DIRECTIONAL =
  /(^|-)(left|right|next|previous|forward|backward|back|undo|redo|reply|login|logout|indent|outdent|sidebar)(-|$)/;

const manifestPath = join(pkg, "manifest.json");
const previous = existsSync(manifestPath)
  ? JSON.parse(readFileSync(manifestPath, "utf8"))
  : { assets: [], aliases: {}, sources: {} };
const licenses = loadLicenses(join(pkg, "licenses.json"));
const report = {
  added: [],
  modified: [],
  renamed: [],
  removed: [],
  duplicates: [],
  failures: [],
  skippedFiles: [],
  filesRead: [],
};

if (!existsSync(sourceDir))
  throw new Error(`Figma folder not found: ${sourceDir}. Set DGA_FIGMA_DIR or pass --source.`);
const figFiles = readdirSync(sourceDir)
  .filter((f) => f.endsWith(".fig"))
  .sort();
if (!figFiles.length) throw new Error(`No .fig files in ${sourceDir}.`);

// --- extract -------------------------------------------------------------------------------------------------------
const records = []; // fresh assets: { entry, data }
const carriedById = new Map(); // entries of unchanged files, kept as they are; an image shared by files is kept once
const carry = (a) => carriedById.set(a.id, a);
const sources = {};
const usedImages = new Map();

for (const file of figFiles) {
  const base = file.replace(/\.fig$/, "");
  const stat = statSync(join(sourceDir, file));
  sources[file] = { size: stat.size, mtimeMs: Math.round(stat.mtimeMs) };
  const old = previous.sources?.[file];
  if (only && !file.includes(only)) {
    if (old) sources[file] = old;
    report.skippedFiles.push(file);
    for (const a of previous.assets) if (a.source?.file === base || a.usedIn?.includes(base)) carry(a);
    continue;
  }
  if (!force && old && old.size === sources[file].size && old.mtimeMs === sources[file].mtimeMs) {
    report.skippedFiles.push(file);
    for (const a of previous.assets) if (a.source?.file === base || a.usedIn?.includes(base)) carry(a);
    continue;
  }
  console.log(`Reading ${file}`);
  report.filesRead.push(file);
  try {
    const { canvas, images } = unzipFig(join(sourceDir, file));
    const doc = decodeCanvas(canvas);
    if (file.startsWith("Icons"))
      for (const i of extractIcons(doc))
        records.push({
          raw: {
            ...i,
            type: "icon",
            variant: i.style,
            data: i.svg,
            format: "svg",
            width: i.size,
            height: i.size,
            monochrome: !i.multicolor,
            source: { file: base, page: "ICONS" },
          },
        });
    const logos = extractLogos(doc, base);
    report.failures.push(...logos.failures);
    for (const l of logos.found) records.push({ raw: l });
    for (const img of extractImages(doc, images, base)) {
      const seen = usedImages.get(img.hash);
      if (seen) {
        seen.usedIn.add(base);
        for (const n of img.names) seen.raw.names.push(n);
        continue;
      }
      const record = { raw: img, usedIn: new Set([base]) };
      usedImages.set(img.hash, record);
      records.push(record);
    }
  } catch (error) {
    report.failures.push({ name: file, file, reason: `could not read: ${error.message}` });
    // A file that fails keeps its previous assets, so a failure never looks like a removal.
    for (const a of previous.assets) if (a.source?.file === base) carry(a);
  }
}

// Fonts are not in the Figma files; see fonts.mjs.
const fonts = fontRecords(root);
report.failures.push(...fonts.failures);
for (const raw of [...fonts.records, ...localFontRecords(pkg)]) records.push({ raw });

// --- build entries -------------------------------------------------------------------------------------------------
// Identifiers stay stable: an asset that is already in the manifest keeps its id (matched by its Figma id), so
// existing references survive a re-sync and a rename in Figma. A new asset whose id is taken gets a content suffix.
const keyOf = (type, figmaId, variant) => `${type}|${figmaId}|${variant}`;
const known = new Map(previous.assets.map((a) => [keyOf(a.type, a.figmaId, a.variant), a]));
const carried = [...carriedById.values()];
const taken = new Set(carried.map((a) => a.id));
for (const { raw } of records) {
  const prev = known.get(keyOf(raw.type, raw.figmaId, raw.variant));
  if (prev) taken.add(prev.id);
}
const assign = (candidate, prev, hash) => {
  if (prev) return prev.id;
  let id = taken.has(candidate) ? `${candidate}-${hash.slice(0, 6)}` : candidate;
  for (let n = 2; taken.has(id); n++) id = `${candidate}-${hash.slice(0, 6)}-${n}`;
  taken.add(id);
  return id;
};
const fresh = [];
const licenseTexts = new Map();
const byContent = new Map();
for (const { raw, usedIn } of records) {
  const isImage = raw.type === "image";
  const text = raw.data;
  const hash = isImage ? raw.hash.slice(0, 12) : sha(text);
  const dedupeKey = `${raw.type}:${raw.variant}:${hash}:${raw.name}`;
  if (byContent.has(dedupeKey)) {
    report.duplicates.push({ name: raw.name, reason: "exact duplicate", figmaId: raw.figmaId });
    continue;
  }
  byContent.set(dedupeKey, true);
  const base = isImage
    ? `${slug(raw.name) || "image"}-${hash.slice(0, 6)}`
    : slug(raw.slug ?? raw.id ?? raw.name);
  const entry = {
    id: "",
    type: raw.type,
    name: raw.name,
    slug: "",
    figmaName: raw.figmaName,
    figmaId: raw.figmaId,
    category: raw.category,
    categorySlug: slug(raw.category),
    variant: raw.variant,
    format: raw.format,
    width: raw.width,
    height: raw.height,
    monochrome: raw.monochrome,
    directional: raw.type === "icon" ? DIRECTIONAL.test(raw.id) : false,
    keywords:
      raw.type === "icon"
        ? keywordsFor(raw.id, raw.category)
        : {
            en: [
              ...new Set(
                raw.name
                  .toLowerCase()
                  .split(/[^a-z0-9]+/)
                  .filter((w) => w.length > 2),
              ),
            ],
            ar: [],
          },
    source: raw.source,
    hash,
    bytes: Buffer.byteLength(text),
  };
  if (usedIn) entry.usedIn = [...usedIn];
  if (raw.font) entry.font = raw.font;
  if (raw.note) entry.note = raw.note;
  if (isImage && raw.names.length > 1) entry.usedAs = [...new Set(raw.names)].slice(0, 12);
  const prev = known.get(keyOf(raw.type, raw.figmaId, raw.variant));
  if (prev && prev.name !== entry.name)
    report.renamedInFigma.push(`${prev.id}: "${prev.name}" -> "${entry.name}"`);
  const lic = licenseFor(licenses, entry);
  entry.license = lic.license;
  entry.restrictions = lic.restrictions;
  entry.status = raw.unavailable ? "unavailable" : lic.redistributable ? "available" : "restricted";
  const prefix = lic.redistributable ? "" : "restricted/";
  if (raw.type === "icon") {
    entry.slug = base;
    entry.id = assign(`icon/${raw.variant}/${base}`, prev, hash);
    entry.slug = entry.id.split("/").pop();
    entry.path = `${prefix}icons/${raw.variant}/${entry.slug}.${raw.format}`;
  } else if (raw.type === "logo") {
    entry.id = assign(`logo/${base}`, prev, hash);
    entry.slug = entry.id.split("/").pop();
    entry.path = `${prefix}logos/${entry.slug}.${raw.format}`;
  } else if (raw.type === "font") {
    const family = slug(raw.category);
    entry.id = assign(`font/${family}/${slug(raw.variant)}`, prev, hash);
    entry.slug = entry.id.split("/").pop();
    entry.path = raw.unavailable
      ? null
      : raw.local
        ? `restricted/fonts/${raw.category}/${raw.figmaId.split("/").pop()}`
        : `${prefix}fonts/${family}/${entry.slug}.${raw.format}`;
    if (raw.licenseText) licenseTexts.set(family, raw.licenseText);
  } else {
    entry.id = assign(`image/${base}`, prev, hash);
    entry.slug = entry.id.split("/").pop();
    entry.path = `${prefix}images/${entry.categorySlug}/${entry.slug}.${raw.format}`;
  }
  fresh.push({ entry, data: raw.data });
}
const all = [...fresh.map((f) => f.entry), ...carried].sort((a, b) => a.id.localeCompare(b.id));

// --- diff against the previous manifest ----------------------------------------------------------------------------
const oldById = new Map(previous.assets.map((a) => [a.id, a]));
const newById = new Map(all.map((a) => [a.id, a]));
// Files that were not read keep every entry, so only entries of files that were read can be removed.
const readBases = new Set(report.filesRead.map((f) => f.replace(/\.fig$/, "")));
const removed = previous.assets.filter((a) => !newById.has(a.id) && readBases.has(a.source?.file));
const added = fresh.filter((f) => !oldById.has(f.entry.id));
for (const { entry } of fresh) {
  const old = oldById.get(entry.id);
  if (old && old.hash !== entry.hash) report.modified.push(entry.id);
}
const aliases = { ...(previous.aliases ?? {}) };
for (const gone of [...removed]) {
  const twin = added.find(
    (a) =>
      a.entry.figmaId === gone.figmaId ||
      (a.entry.hash === gone.hash && a.entry.variant === gone.variant && a.entry.type === gone.type),
  );
  if (twin) {
    report.renamed.push(`${gone.id} -> ${twin.entry.id}`);
    aliases[gone.id] = twin.entry.id;
    removed.splice(removed.indexOf(gone), 1);
    added.splice(added.indexOf(twin), 1);
  }
}
report.added = added.map((a) => a.entry.id);
report.removed = removed.map((a) => a.id);
if (report.removed.length + report.renamed.length && !allowBreaking) {
  console.error(
    `Breaking changes: ${report.removed.length} removed, ${report.renamed.length} renamed. Nothing was written.`,
  );
  console.error(
    "Review them, then rerun with --allow-breaking. A renamed asset keeps an alias so existing references resolve.",
  );
  console.error(
    JSON.stringify({ removed: report.removed.slice(0, 20), renamed: report.renamed.slice(0, 20) }, null, 2),
  );
  process.exit(2);
}

// --- write ---------------------------------------------------------------------------------------------------------
let written = 0;
const extra = [];
for (const [family, text] of licenseTexts) extra.push({ path: `fonts/${family}/OFL.txt`, data: text });
const faces = all.filter((a) => a.type === "font" && a.status === "available" && a.font);
extra.push({
  path: "fonts/fonts.css",
  data:
    "/* Generated by scripts/dga-assets/sync.mjs from the committed font files. */\n" +
    faces
      .map(
        (a) =>
          `@font-face {\n  font-family: "${a.font.family}";\n  font-style: ${a.font.style};\n  font-weight: ${a.font.weight};\n  font-display: swap;\n  src: url("./${a.path.replace(/^fonts\//, "")}") format("woff2");\n${a.font.unicodeRange ? `  unicode-range: ${a.font.unicodeRange};\n` : ""}}\n`,
      )
      .join("\n"),
});
for (const { path, data } of extra) fresh.push({ entry: { path, extra: true }, data });
for (const { entry, data } of fresh) {
  if (!entry.path) continue;
  const file = join(pkg, entry.path);
  const buf = Buffer.isBuffer(data) ? data : Buffer.from(data);
  if (existsSync(file) && readFileSync(file).equals(buf)) continue;
  written++;
  if (dryRun) continue;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, buf);
}
if (!dryRun) for (const gone of removed) rmSync(join(pkg, gone.path), { force: true });
const count = (status) => all.filter((a) => a.status === status).length;
const byType = Object.fromEntries(
  [...new Set(all.map((a) => a.type))].map((t) => [t, all.filter((a) => a.type === t).length]),
);
const manifest = {
  $comment: "Generated by scripts/dga-assets/sync.mjs. Do not edit by hand.",
  version: 1,
  generator: "scripts/dga-assets/sync.mjs",
  counts: { total: all.length, available: count("available"), restricted: count("restricted"), byType },
  aliases,
  sources,
  assets: all,
};
if (!dryRun) writeFileSync(manifestPath, JSON.stringify(manifest) + "\n");
console.log(
  JSON.stringify(
    {
      filesRead: report.filesRead.length,
      filesSkipped: report.skippedFiles.length,
      added: report.added.length,
      modified: report.modified.length,
      renamed: report.renamed,
      renamedInFigma: report.renamedInFigma,
      removed: report.removed,
      duplicates: report.duplicates.length,
      failures: [...new Map(report.failures.map((f) => [`${f.name}|${f.reason}`, f])).values()],
      written,
      counts: manifest.counts,
    },
    null,
    2,
  ),
);
if (dryRun) console.log("Dry run: no files were written.");
