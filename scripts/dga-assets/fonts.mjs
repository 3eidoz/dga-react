// Fonts. A .fig file stores only the family names, never the font files, so fonts cannot be exported from Figma.
// Families under the SIL Open Font License are copied from their Fontsource npm package (the license text travels
// with them). Every other family is listed as unavailable; its files can be installed locally, see
// docs/governance/dga-assets.md.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

const OPEN = [
  {
    family: "IBM Plex Sans Arabic",
    pkg: "ibm-plex-sans-arabic",
    subsets: ["arabic", "latin"],
    weights: [400, 500, 600, 700],
    styles: ["normal"],
    role: "Primary Arabic and Latin typeface of the DGA designs",
  },
  {
    family: "IBM Plex Sans",
    pkg: "ibm-plex-sans",
    subsets: ["latin"],
    weights: [400, 500, 600, 700],
    styles: ["normal", "italic"],
    role: "Latin typeface used with IBM Plex Sans Arabic",
  },
  {
    family: "Inter",
    pkg: "inter",
    subsets: ["latin"],
    weights: [400, 500, 600, 700, 800],
    styles: ["normal"],
    role: "Latin typeface used in the Figma documentation frames",
  },
];

// Families the designs use that are not under an open license, or are not worth bundling.
const UNAVAILABLE = [
  [
    "Saudi",
    "A custom typeface that appears in the DGA designs (Regular and Bold). It is not published under an open license. Install the files you were given, see docs/governance/dga-assets.md.",
  ],
  [
    "Euclid Circular A",
    "Commercial typeface (Swiss Typefaces). Used in a few Figma frames. Not redistributable.",
  ],
  ["SF Pro Text", "Apple system typeface. Its license limits use to Apple platforms. Not redistributable."],
  ["SF Compact Text", "Apple system typeface. Not redistributable."],
  ["SF Compact Display", "Apple system typeface. Not redistributable."],
  ["Segoe UI", "Microsoft system typeface. Not redistributable."],
  ["Product Sans", "Google brand typeface. Not redistributable."],
  ["Eudoxus Sans", "Used four times in the Figma frames. License not verified, so it is not bundled."],
  [
    "IBM Plex Mono",
    "Open license, but used twice in Figma documentation frames. Add it from @fontsource/ibm-plex-mono if you need it.",
  ],
  [
    "Roboto Mono",
    "Open license, but used four times in Figma documentation frames. Add it from @fontsource/roboto-mono if you need it.",
  ],
];

const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** unicode-range and display values come from the package's own CSS, so nothing is invented here. */
function faceInfo(cssText, file) {
  const block = cssText
    .split("@font-face")
    .find((b) => b.includes(`/${file})`) || b.includes(`./files/${file}`));
  return block?.match(/unicode-range:\s*([^;]+);/)?.[1].trim();
}

export function fontRecords(rootDir) {
  const records = [];
  const failures = [];
  for (const f of OPEN) {
    let pkgDir;
    try {
      pkgDir = dirname(require.resolve(`@fontsource/${f.pkg}/package.json`, { paths: [rootDir] }));
    } catch {
      failures.push({ name: f.family, file: "fonts", reason: `@fontsource/${f.pkg} is not installed` });
      continue;
    }
    const license = readFileSync(join(pkgDir, "LICENSE"), "utf8");
    for (const style of f.styles)
      for (const weight of f.weights) {
        const cssName = style === "normal" ? `${weight}.css` : `${weight}-italic.css`;
        const css = existsSync(join(pkgDir, cssName)) ? readFileSync(join(pkgDir, cssName), "utf8") : "";
        for (const subset of f.subsets) {
          const file = `${f.pkg}-${subset}-${weight}-${style}.woff2`;
          const path = join(pkgDir, "files", file);
          if (!existsSync(path)) {
            failures.push({
              name: `${f.family} ${weight} ${style} ${subset}`,
              file: "fonts",
              reason: `missing ${file}`,
            });
            continue;
          }
          records.push({
            type: "font",
            name: `${f.family} ${weight} ${style} (${subset})`,
            slug: `${weight}-${style}-${subset}`,
            figmaName: f.family,
            figmaId: `${f.family}/${weight}/${style}/${subset}`,
            category: f.family,
            variant: `${weight}-${style}-${subset}`,
            format: "woff2",
            width: 0,
            height: 0,
            monochrome: false,
            directional: false,
            data: readFileSync(path),
            source: { file: `npm:@fontsource/${f.pkg}`, page: "" },
            font: {
              family: f.family,
              weight,
              style,
              subset,
              unicodeRange: faceInfo(css, file),
              role: f.role,
            },
            licenseText: license,
          });
        }
      }
  }
  const unavailable = UNAVAILABLE.map(([family, note]) => ({
    type: "font",
    name: family,
    slug: "unavailable",
    figmaName: family,
    figmaId: `${family}/unavailable`,
    category: family,
    variant: "unavailable",
    format: "none",
    width: 0,
    height: 0,
    monochrome: false,
    directional: false,
    data: Buffer.alloc(0),
    unavailable: true,
    note,
    source: { file: "Figma font references", page: "" },
  }));
  return { records: [...records, ...unavailable], failures };
}

/** Font files the owner placed in packages/assets/restricted/fonts/<family>/ are listed too, as restricted. */
export function localFontRecords(pkgDir) {
  const base = join(pkgDir, "restricted", "fonts");
  if (!existsSync(base)) return [];
  const out = [];
  for (const family of readdirSync(base, { withFileTypes: true }).filter((d) => d.isDirectory())) {
    for (const file of readdirSync(join(base, family.name)).filter((x) =>
      [".woff2", ".woff", ".ttf", ".otf"].includes(extname(x)),
    )) {
      out.push({
        type: "font",
        name: `${family.name} ${file.replace(extname(file), "")}`,
        slug: slug(file.replace(extname(file), "")),
        figmaName: family.name,
        figmaId: `local/${family.name}/${file}`,
        category: family.name,
        variant: slug(file.replace(extname(file), "")),
        format: extname(file).slice(1),
        width: 0,
        height: 0,
        monochrome: false,
        directional: false,
        data: readFileSync(join(base, family.name, file)),
        source: { file: "local install", page: "" },
        local: true,
      });
    }
  }
  return out;
}
