/** Types and pure helpers for the DGA asset browser. No React here, so they are easy to read and to test. */

export type AssetType =
  "icon" | "illustration" | "logo" | "artwork" | "background" | "pattern" | "image" | "font";

export interface Asset {
  id: string;
  type: AssetType;
  name: string;
  slug: string;
  figmaName: string;
  figmaId: string;
  category: string;
  categorySlug: string;
  variant: string;
  format: string;
  width: number;
  height: number;
  /** True when the SVG draws with currentColor, so it can be recolored. */
  monochrome: boolean;
  /** True when the glyph points somewhere and should mirror in right-to-left layouts. */
  directional: boolean;
  keywords: { en: string[]; ar: string[] };
  source: { file: string; page: string };
  hash: string;
  bytes: number;
  license: string;
  restrictions: string;
  status: "available" | "restricted" | "unavailable";
  /** Relative to packages/assets, for example icons/stroke/arrow-left-01.svg. Null when no file ships. */
  path: string | null;
}

export interface Manifest {
  version: number;
  counts: Record<string, number>;
  aliases: Record<string, string>;
  assets: Asset[];
}

/** Where main.ts serves packages/assets from. */
export const ASSET_BASE = "/dga-assets";
export const PACKAGE_NAME = "@mashrabiya-ui/assets";

export const assetUrl = (path: string) =>
  `${ASSET_BASE}/${path.split("/").map(encodeURIComponent).join("/")}`;

let manifestRequest: Promise<Manifest> | null = null;

/** Loads manifest.json once per page. A failed request is forgotten so that "Try again" really retries. */
export function loadManifest(): Promise<Manifest> {
  manifestRequest ??= fetch(`${ASSET_BASE}/manifest.json`)
    .then((response) => {
      if (!response.ok) throw new Error(`manifest.json: ${response.status}`);
      return response.json() as Promise<Manifest>;
    })
    .catch((error: unknown) => {
      manifestRequest = null;
      throw error;
    });
  return manifestRequest;
}

/**
 * Case-insensitive, Arabic-safe text normalisation: strips diacritics and tatweel, folds alef, yeh and teh
 * marbuta variants, and turns Arabic-Indic digits into Latin ones.
 */
export function normalizeText(value: string): string {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/ـ/g, "")
    .replace(/\p{Mn}/gu, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0));
}

export interface IndexedAsset {
  asset: Asset;
  haystack: string;
}

export const buildIndex = (assets: Asset[]): IndexedAsset[] =>
  assets.map((asset) => ({
    asset,
    haystack: normalizeText(
      [asset.name, asset.slug, asset.category, ...asset.keywords.en, ...asset.keywords.ar].join(" "),
    ),
  }));

export type Tri = "all" | "yes" | "no";

export interface Filters {
  query: string;
  type: string;
  category: string;
  variant: string;
  status: string;
  monochrome: Tri;
  directional: Tri;
}

export const emptyFilters: Filters = {
  query: "",
  type: "all",
  category: "all",
  variant: "all",
  status: "all",
  monochrome: "all",
  directional: "all",
};

const triMatches = (tri: Tri, value: boolean) => tri === "all" || (tri === "yes") === value;

/** Every word of the query has to appear somewhere in the searchable text. */
export function filterAssets(index: IndexedAsset[], filters: Filters): Asset[] {
  const words = normalizeText(filters.query).split(/\s+/).filter(Boolean);
  const result: Asset[] = [];
  for (const { asset, haystack } of index) {
    if (filters.type !== "all" && asset.type !== filters.type) continue;
    if (filters.category !== "all" && asset.categorySlug !== filters.category) continue;
    if (filters.variant !== "all" && asset.variant !== filters.variant) continue;
    if (filters.status !== "all" && asset.status !== filters.status) continue;
    if (!triMatches(filters.monochrome, asset.monochrome)) continue;
    if (!triMatches(filters.directional, asset.directional)) continue;
    if (words.some((word) => !haystack.includes(word))) continue;
    result.push(asset);
  }
  return result;
}

/** Same glyph in the other variants (stroke and solid), keyed by type, category and name. */
export function buildSiblings(assets: Asset[]): Map<string, Asset[]> {
  const map = new Map<string, Asset[]>();
  for (const asset of assets) {
    const key = `${asset.type}|${asset.categorySlug}|${asset.name}`;
    const list = map.get(key);
    if (list) list.push(asset);
    else map.set(key, [asset]);
  }
  return map;
}

export const siblingKey = (asset: Asset) => `${asset.type}|${asset.categorySlug}|${asset.name}`;

export const packagePath = (asset: Asset) => (asset.path === null ? null : `${PACKAGE_NAME}/${asset.path}`);

const withoutExtension = (path: string) => path.replace(/\.[a-z0-9]+$/i, "");

/** A valid JavaScript identifier, for example arrowLeft01Stroke. */
export function identifierFor(asset: Asset): string {
  const words = `${asset.slug} ${asset.variant === "default" ? "" : asset.variant}`
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean);
  const camel = words
    .map((word, i) =>
      i === 0 ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
    )
    .join("");
  return /^[a-z]/.test(camel) ? camel : `asset${camel[0]?.toUpperCase() ?? ""}${camel.slice(1)}`;
}

const readableName = (asset: Asset) => asset.name.replace(/-/g, " ");

export function usageSnippet(asset: Asset): string | null {
  if (asset.path === null) return null;
  const id = identifierFor(asset);
  const from = `${PACKAGE_NAME}/${withoutExtension(asset.path)}`;
  if (asset.type === "icon") {
    const props = `icon={${id}} label="${readableName(asset)}"${asset.directional ? " mirror" : ""}`;
    const note = asset.directional ? "// Directional icon: mirror flips it in right-to-left layouts.\n" : "";
    return `import ${id} from "${from}";\n\n${note}<Icon ${props} />`;
  }
  if (asset.type === "font") {
    const family = asset.name;
    const format = asset.format === "woff2" ? ' format("woff2")' : "";
    return `@font-face {\n  font-family: "${family}";\n  src: url("${PACKAGE_NAME}/${asset.path}")${format};\n}`;
  }
  return `import ${id} from "${PACKAGE_NAME}/${asset.path}";\n\n<img src={${id}} alt="${readableName(asset)}" />`;
}

export const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));

export const formatNumber = (value: number, locale: string) => new Intl.NumberFormat(locale).format(value);

export const formatBytes = (bytes: number, locale: string) =>
  bytes < 1024
    ? `${formatNumber(bytes, locale)} B`
    : `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(bytes / 1024)} KB`;
