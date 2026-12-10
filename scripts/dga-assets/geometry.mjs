// Turns Figma vector geometry into SVG path data. A geometry blob is a list of commands:
// 0 close, 1 move (x y), 2 line (x y), 3 quadratic (x1 y1 x y), 4 cubic (x1 y1 x2 y2 x y). Floats are little endian.
const round = (n) => {
  const r = Math.round(n * 100) / 100;
  return Object.is(r, -0) ? 0 : r;
};

export function matrixOf(node) {
  const t = node.transform;
  return t ? [t.m00, t.m01, t.m02, t.m10, t.m11, t.m12] : [1, 0, 0, 0, 1, 0];
}

/** Multiplies parent * child (2D affine, rows [a b tx] [c d ty]). */
export function compose(p, c) {
  return [
    p[0] * c[0] + p[1] * c[3],
    p[0] * c[1] + p[1] * c[4],
    p[0] * c[2] + p[1] * c[5] + p[2],
    p[3] * c[0] + p[4] * c[3],
    p[3] * c[1] + p[4] * c[4],
    p[3] * c[2] + p[4] * c[5] + p[5],
  ];
}

export function blobToPath(bytes, m) {
  const b = Buffer.from(bytes);
  const pt = (x, y) => [round(m[0] * x + m[1] * y + m[2]), round(m[3] * x + m[4] * y + m[5])];
  let i = 0;
  let d = "";
  const f = () => {
    const v = b.readFloatLE(i);
    i += 4;
    return v;
  };
  while (i < b.length) {
    const c = b[i++];
    if (c === 0) d += "Z";
    else if (c === 1) d += `M${pt(f(), f()).join(" ")}`;
    else if (c === 2) d += `L${pt(f(), f()).join(" ")}`;
    else if (c === 3) d += `Q${pt(f(), f()).join(" ")} ${pt(f(), f()).join(" ")}`;
    else if (c === 4) d += `C${pt(f(), f()).join(" ")} ${pt(f(), f()).join(" ")} ${pt(f(), f()).join(" ")}`;
    else throw new Error(`Unknown path command ${c}`);
  }
  return d;
}

const hex = (c) =>
  "#" +
  [c.r, c.g, c.b]
    .map((v) =>
      Math.round(v * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");

function invert(t) {
  const det = t.m00 * t.m11 - t.m01 * t.m10;
  return {
    a: t.m11 / det,
    b: -t.m01 / det,
    tx: (t.m01 * t.m12 - t.m11 * t.m02) / det,
    c: -t.m10 / det,
    d: t.m00 / det,
    ty: (t.m10 * t.m02 - t.m00 * t.m12) / det,
  };
}

/**
 * The first visible paint of a node as { color, opacity } for a solid fill, or { gradient } for a linear gradient.
 * A Figma gradient transform maps the node's unit square to gradient space, where the gradient runs from (0, 0.5) to
 * (1, 0.5). Inverting it and scaling by the node size gives the two end points in node space; `m` then moves them to
 * the SVG's space. Other paint types return null.
 */
export function solidPaint(paints, size, m = [1, 0, 0, 0, 1, 0]) {
  const p = (paints ?? []).find((x) => x.visible !== false);
  if (!p) return null;
  if (p.type === "SOLID") return { color: hex(p.color), opacity: (p.opacity ?? 1) * (p.color.a ?? 1) };
  if (p.type === "GRADIENT_LINEAR" && p.transform && size) {
    const inv = invert(p.transform);
    const at = (u, v) => {
      const x = (inv.a * u + inv.b * v + inv.tx) * size.x;
      const y = (inv.c * u + inv.d * v + inv.ty) * size.y;
      return [m[0] * x + m[1] * y + m[2], m[3] * x + m[4] * y + m[5]];
    };
    const [x1, y1] = at(0, 0.5);
    const [x2, y2] = at(1, 0.5);
    return {
      gradient: {
        x1: round(x1),
        y1: round(y1),
        x2: round(x2),
        y2: round(y2),
        stops: (p.stops ?? []).map((s) => ({
          offset: round(s.position),
          color: hex(s.color),
          opacity: round((s.color.a ?? 1) * (p.opacity ?? 1)),
        })),
      },
    };
  }
  return null;
}

/**
 * Collects the filled paths below a node: [{ d, rule, color, opacity }]. A boolean operation already carries its
 * combined outline, so its children are not visited. Strokes are taken from `strokeGeometry` when a node has no fill.
 */
export function collectPaths(node, ctx, base = [1, 0, 0, 0, 1, 0], top = true) {
  const { blobs, children } = ctx;
  const out = [];
  if (node.visible === false) return out;
  const m = top ? base : compose(base, matrixOf(node));
  const fills = node.fillGeometry ?? [];
  const strokes = node.strokeGeometry ?? [];
  const own =
    node.type === "VECTOR" ||
    node.type === "BOOLEAN_OPERATION" ||
    node.type === "ELLIPSE" ||
    node.type === "ROUNDED_RECTANGLE";
  if (own && (fills.length || strokes.length)) {
    const fillPaint = solidPaint(node.fillPaints, node.size, m);
    const strokePaint = solidPaint(node.strokePaints, node.size, m);
    for (const g of fills)
      out.push({
        d: blobToPath(blobs[g.commandsBlob].bytes, m),
        rule: g.windingRule === "ODD" ? "evenodd" : "nonzero",
        paint: fillPaint,
        opacity: node.opacity ?? 1,
      });
    if (!fills.length)
      for (const g of strokes)
        out.push({
          d: blobToPath(blobs[g.commandsBlob].bytes, m),
          rule: g.windingRule === "ODD" ? "evenodd" : "nonzero",
          paint: strokePaint,
          opacity: node.opacity ?? 1,
        });
    if (node.type === "BOOLEAN_OPERATION") return out;
    return out;
  }
  for (const c of children(node)) out.push(...collectPaths(c, ctx, m, false));
  return out;
}
