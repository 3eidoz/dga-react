// Raster images from a Figma file, named after the layers that use them. Each image is exported once, as the
// original bytes, so nothing is recompressed or approximated.

const GENERIC =
  /^(image|rectangle|frame|group|ellipse|vector|mask|fill|bg|background|photo|picture|component|instance|\d+)[\s\d]*$/i;

const hex = (bytes) => Buffer.from(bytes).toString("hex");

function dimensions(buf) {
  if (buf[0] === 0x89 && buf.toString("latin1", 1, 4) === "PNG")
    return { format: "png", width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i < buf.length) {
      if (buf[i] !== 0xff) return { format: "jpg", width: 0, height: 0 };
      const marker = buf[i + 1];
      const len = buf.readUInt16BE(i + 2);
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker))
        return { format: "jpg", height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
      i += 2 + len;
    }
    return { format: "jpg", width: 0, height: 0 };
  }
  if (buf.toString("latin1", 0, 4) === "RIFF") return { format: "webp", width: 0, height: 0 };
  return { format: "bin", width: 0, height: 0 };
}

/** @returns Array of asset records for the images in one file; `names` lists every layer name that uses an image. */
export function extractImages(doc, images, file) {
  const users = new Map();
  const byId = new Map(doc.nodes.map((n) => [doc.id(n.guid), n]));
  for (const n of doc.nodes) {
    for (const p of n.fillPaints ?? []) {
      if (p.type !== "IMAGE" || !p.image?.hash) continue;
      const h = hex(p.image.hash);
      if (!users.has(h)) users.set(h, []);
      // A generic layer name ("Rectangle 12") says nothing, so walk up to the nearest meaningful ancestor.
      let label = n.name ?? "";
      let at = n;
      for (let up = 0; GENERIC.test(label.trim()) && up < 4; up++) {
        at = byId.get(doc.id(at.parentIndex?.guid));
        if (!at) break;
        label = at.name ?? label;
      }
      users.get(h).push(label.trim());
    }
  }
  const out = [];
  for (const [hash, data] of images) {
    const names = [...new Set(users.get(hash) ?? [])];
    const { format, width, height } = dimensions(data);
    out.push({
      type: "image",
      hash,
      names,
      name: names.find((x) => x && !GENERIC.test(x)) ?? "Image",
      figmaName: names.join(" | "),
      figmaId: hash,
      category: file,
      variant: "default",
      format,
      width,
      height,
      monochrome: false,
      directional: false,
      data,
      source: { file, page: "" },
    });
  }
  return out;
}
