// Reads the document tree out of a Figma .fig file. The file is a zip; canvas.fig inside it is a Kiwi message.
// Only this machine reads the .fig files. They are never committed (see .gitignore).
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { inflateRawSync } from "node:zlib";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const kiwi = require("kiwi-schema");
const { decompress } = require("fzstd");

const inflate = (chunk) => {
  try {
    return inflateRawSync(chunk);
  } catch {
    return Buffer.from(decompress(chunk));
  }
};

/** Returns the unzipped contents of a .fig file as { canvas: Buffer, images: Map(hash -> Buffer), meta }. */
export function unzipFig(path) {
  const dir = mkdtempSync(join(tmpdir(), "dga-fig-"));
  try {
    execFileSync("unzip", ["-o", "-q", path, "-d", dir]);
    const images = new Map();
    try {
      for (const name of readdirSync(join(dir, "images")))
        images.set(name, readFileSync(join(dir, "images", name)));
    } catch {
      // A file may carry no images.
    }
    let meta = {};
    try {
      meta = JSON.parse(readFileSync(join(dir, "meta.json"), "utf8"));
    } catch {
      // meta.json is optional.
    }
    return { canvas: readFileSync(join(dir, "canvas.fig")), images, meta };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** Decodes a canvas.fig buffer into a node tree with lookup helpers. */
export function decodeCanvas(buf) {
  let off = 12;
  const chunks = [];
  while (off + 4 <= buf.length) {
    const len = buf.readUInt32LE(off);
    off += 4;
    chunks.push(buf.subarray(off, off + len));
    off += len;
  }
  const schema = kiwi.compileSchema(kiwi.decodeBinarySchema(new Uint8Array(inflate(chunks[0]))));
  const msg = schema.decodeMessage(new Uint8Array(inflate(chunks[1])));
  const id = (g) => (g ? `${g.sessionID}:${g.localID}` : null);
  const nodes = msg.nodeChanges;
  const kids = new Map();
  for (const n of nodes) {
    const p = id(n.parentIndex?.guid);
    if (!p) continue;
    if (!kids.has(p)) kids.set(p, []);
    kids.get(p).push(n);
  }
  const children = (n) => kids.get(id(n.guid)) ?? [];
  const walk = (n, visit) => {
    visit(n);
    for (const c of children(n)) walk(c, visit);
  };
  const root = nodes.find((n) => n.type === "DOCUMENT");
  return { nodes, blobs: msg.blobs ?? [], root, id, children, walk, pages: children(root) };
}
