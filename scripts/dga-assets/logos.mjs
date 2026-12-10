// Vector logos and marks: the DGA and 2030 Vision logos, header logos and logomarks. Rendered like icons, but they
// keep their own colors. A logo that uses a gradient or image fill is reported instead of approximated.
import { collectPaths } from "./geometry.mjs";
import { toSvg } from "./icons.mjs";

const LOGO = /^(Logo=|_Logomark$|2030 Vision Logo$)/;

export function extractLogos(doc, file) {
  const ctx = { blobs: doc.blobs, children: doc.children };
  const found = [];
  const failures = [];
  for (const n of doc.nodes) {
    if (!LOGO.test(n.name ?? "") || !["SYMBOL", "FRAME"].includes(n.type)) continue;
    const unsupported = [];
    doc.walk(n, (x) => {
      for (const p of x.fillPaints ?? [])
        if (p.visible !== false && !["SOLID", "GRADIENT_LINEAR"].includes(p.type)) unsupported.push(p.type);
    });
    if (unsupported.length) {
      failures.push({
        name: n.name,
        file,
        reason: `unsupported paint: ${[...new Set(unsupported)].join(", ")}`,
      });
      continue;
    }
    let paths;
    try {
      paths = collectPaths(n, ctx);
    } catch (e) {
      failures.push({ name: n.name, file, reason: e.message });
      continue;
    }
    if (!paths.length || !n.size) continue;
    // Logos keep their own colors: no path may fall back to currentColor.
    const colored = paths.map((p) => ({ ...p, paint: p.paint ?? { color: "#000000", opacity: 1 } }));
    const w = Math.round(n.size.x * 100) / 100;
    const h = Math.round(n.size.y * 100) / 100;
    const svg = toSvg(colored, w, h);
    found.push({
      type: "logo",
      name: n.name.replace(/^Logo=/, "Logo ").replace(/^_/, ""),
      figmaName: n.name,
      figmaId: doc.id(n.guid),
      category: "Logos",
      variant: "default",
      format: "svg",
      width: w,
      height: h,
      monochrome: false,
      directional: false,
      data: svg,
      source: { file, page: "" },
    });
  }
  return { found, failures };
}
