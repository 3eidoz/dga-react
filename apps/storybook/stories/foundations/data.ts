// Everything on the Foundations pages is read from files the build already produces, so the pages cannot
// drift from the code: the token values from the tokens package, the statuses from the traceability matrix.
import tokens from "@mashrabiya-ui/tokens/json";
import matrix from "../../../../docs/compliance/dga-traceability-matrix.json";

export type Token = { path: string[]; name: string; cssVar: string; value: string };

type Tree = { [key: string]: string | number | Tree };

/** Flattens a token group into rows. The CSS variable is `--msh-` plus the path joined with dashes. */
export function flatten(tree: Tree, path: string[] = []): Token[] {
  return Object.entries(tree).flatMap(([key, value]) =>
    typeof value === "object"
      ? flatten(value, [...path, key])
      : [
          {
            path: [...path, key],
            name: [...path, key].join("."),
            cssVar: `--msh-${[...path, key].join("-")}`,
            value: String(value),
          },
        ],
  );
}

const all = tokens as unknown as Tree;
export const group = (name: string): Token[] => flatten(all[name] as Tree, [name]);

/** The component groups: every top-level group that is not a primitive or semantic one. */
const foundationGroups = ["color", "space", "radius", "border-width", "font", "shadow", "semantic"];
export const componentGroups = Object.keys(all).filter((key) => !foundationGroups.includes(key));

export const isColor = (value: string) => /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value);

/** Sorts numeric steps (25, 50, 100, ... 950) in order; other keys keep their order. */
export const byStep = (a: Token, b: Token) => {
  const x = Number(a.path.at(-1));
  const y = Number(b.path.at(-1));
  return Number.isNaN(x) || Number.isNaN(y) ? 0 : x - y;
};

/** Relative luminance of an opaque hex colour (WCAG 2.2). Translucent colours return undefined. */
function luminance(hex: string): number | undefined {
  let h = hex.slice(1);
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  if (h.length === 8) return undefined;
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

/** WCAG contrast ratio between two opaque hex colours, rounded down to one decimal so 4.49 never shows as 4.5. */
export function contrast(a: string, b: string): number | undefined {
  const la = luminance(a);
  const lb = luminance(b);
  if (la === undefined || lb === undefined) return undefined;
  const ratio = (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  return Math.floor(ratio * 10) / 10;
}

// Palette family names in the Figma Foundations file (reading of 2026-12-08). Every palette value matched.
const figmaFamilies: Record<string, string> = {
  green: "Primary-SA-Flag",
  neutral: "Neutral",
  red: "Red",
  blue: "Blue",
  warning: "Yellow",
  success: "Green",
  gold: "Secondary-Gold",
  lavender: "Tertiary-Lavendar", // spelt this way in the Figma file
};
// The brand step of a family carries "-primary" in its Figma name.
const figmaPrimaryStep: Record<string, string> = { green: "600", gold: "600", lavender: "500" };
// Alpha colours: Figma prefixes per family, including its capital A on yellow.
const figmaAlpha: Record<string, string> = {
  white: "alpha-white-",
  black: "alpha-black-",
  green: "alpha-600-primary-",
  red: "alpha-red-",
  warning: "Alpha-yellow-",
  blue: "alpha-blue-",
  success: "alpha-green-",
};

/** The Figma primitive a palette token copies, for example "Primary-SA-Flag/600-primary". */
export function figmaName(token: Token): string | undefined {
  if (token.path[0] !== "color") return undefined;
  const [, family, step, alphaStep] = token.path;
  if (family === "alpha") return figmaAlpha[step!] && `Alpha/${figmaAlpha[step!]}${alphaStep}`;
  if (step === undefined) return `Base/${family}`;
  const name = figmaFamilies[family!];
  return name && `${name}/${step}${figmaPrimaryStep[family!] === step ? "-primary" : ""}`;
}

/** Converts a rem value to pixels at the default 16px root size, for display only. */
export const px = (value: string) => (value.endsWith("rem") ? `${parseFloat(value) * 16}px` : value);

export type Row = (typeof matrix.components)[number];
export const rows: Row[] = matrix.components;

/** The matrix id prefixes, in the order of the DGA menu. */
export const families = ["ACT", "FRM", "DSP", "FDB", "NAV", "SHL", "STS", "PAT", "COM"] as const;
export type Family = (typeof families)[number];
export const familyOf = (row: Row): Family =>
  row.id.startsWith("COM-") ? "COM" : (row.id.split("-")[1] as Family);

/** Storybook pages for the rows that are built. A row with a status other than "Not started" needs an entry. */
export const storyOf: Record<string, string> = {
  "DGA-ACT-001": "components-button",
  "DGA-ACT-004": "components-link",
  "DGA-FRM-001": "components-textinput",
  "DGA-FRM-002": "components-textarea",
  "DGA-FRM-003": "components-checkbox",
  "DGA-FRM-004": "components-radio",
  "DGA-FRM-007": "components-dropdowninput",
  "DGA-FRM-013": "components-tag",
  "DGA-DSP-001": "components-accordion",
  "DGA-DSP-002": "components-card",
  "DGA-FDB-001": "components-alert",
  "DGA-NAV-001": "components-breadcrumbs",
};

/** A link from inside the story frame to another Storybook page. `_top` leaves the frame. */
export const storyHref = (id: string) => `/?path=/docs/${id}--docs`;
