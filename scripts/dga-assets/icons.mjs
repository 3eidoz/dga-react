// Finds the icon components in the Icons file and renders each as an SVG string.
import { collectPaths } from "./geometry.mjs";

const kebab = (s) =>
  s
    .normalize("NFKD")
    .replace(/[^\w\s&-]/g, "")
    .replace(/&/g, " and ")
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-");

const parseVariant = (name) =>
  Object.fromEntries(
    name.split(",").map((part) => {
      const [k, ...v] = part.split("=");
      return [k.trim().toLowerCase(), v.join("=").trim().toLowerCase()];
    }),
  );

const MONO = new Set(["#161616", "#111827", "#000000", "#0d0d0d", "#1f2a37", "#111927"]);

/**
 * Renders paths to one SVG. Paths painted in the common dark ink use currentColor so the icon follows the text
 * color; any other color is kept, so branded and multicolor icons are not flattened.
 */
export function toSvg(paths, width, height = width) {
  const defs = [];
  const body = paths
    .map((p) => {
      const color = p.paint?.color;
      let fill = !color || MONO.has(color) ? "currentColor" : color;
      if (p.paint?.gradient) {
        const g = p.paint.gradient;
        const id = `g${defs.length + 1}`;
        defs.push(
          `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${g.x1}" y1="${g.y1}" x2="${g.x2}" y2="${g.y2}">` +
            g.stops
              .map(
                (s) =>
                  `<stop offset="${s.offset}" stop-color="${s.color}"${s.opacity < 1 ? ` stop-opacity="${s.opacity}"` : ""}/>`,
              )
              .join("") +
            "</linearGradient>",
        );
        fill = `url(#${id})`;
      }
      const opacity = (p.opacity ?? 1) * (p.paint?.opacity ?? 1);
      return (
        `<path d="${p.d}"` +
        (fill === "currentColor" ? "" : ` fill="${fill}"`) +
        (p.rule === "evenodd" ? ' fill-rule="evenodd" clip-rule="evenodd"' : "") +
        (opacity < 1 ? ` opacity="${Math.round(opacity * 100) / 100}"` : "") +
        "/>"
      );
    })
    .join("");
  const hasColor = paths.some((p) => p.paint?.gradient || (p.paint?.color && !MONO.has(p.paint.color)));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="${hasColor ? "none" : "currentColor"}">${defs.length ? `<defs>${defs.join("")}</defs>` : ""}${body}</svg>`;
}

/** @returns {Array<{category, name, id, style, figmaName, figmaId, size, svg, multicolor}>} */
export function extractIcons(doc) {
  const ctx = { blobs: doc.blobs, children: doc.children };
  const page = doc.pages.find((p) => p.name.includes("ICONS") && !p.name.includes("MISC"));
  const out = [];
  for (const category of doc.children(page)) {
    if (category.type !== "FRAME") continue;
    doc.walk(category, (n) => {
      if (n.type !== "SYMBOL") return;
      const parent = doc.nodes.find((x) => doc.id(x.guid) === doc.id(n.parentIndex?.guid));
      if (!parent || parent === category) return;
      const variant = parseVariant(n.name);
      const paths = collectPaths(n, ctx);
      if (!paths.length) return;
      out.push({
        category: category.name,
        name: parent.name,
        id: kebab(parent.name),
        style: variant.style ?? "default",
        figmaName: `${category.name} / ${parent.name} / ${n.name}`,
        figmaId: doc.id(n.guid),
        size: n.size?.x ?? 24,
        multicolor: paths.some((p) => p.paint?.color && !MONO.has(p.paint.color)),
        svg: toSvg(paths, n.size?.x ?? 24),
      });
    });
  }
  return out;
}
