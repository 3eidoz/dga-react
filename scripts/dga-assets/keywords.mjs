// Search terms for an icon. English comes from its name; Arabic comes from the curated map in keywords.ar.json.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const arPath = join(here, "keywords.ar.json");
const ar = existsSync(arPath) ? JSON.parse(readFileSync(arPath, "utf8")) : {};

const STOP = new Set(["and", "of", "the", "a", "in", "on", "to"]);

export function keywordsFor(id, category) {
  const words = id.split("-").filter((w) => w && !/^\d+$/.test(w) && !STOP.has(w));
  const terms = new Set([
    ...words,
    ...category
      .toLowerCase()
      .split(/[^a-z]+/)
      .filter((w) => w && !STOP.has(w)),
  ]);
  const arabic = new Set();
  for (const w of words) for (const a of ar[w] ?? []) arabic.add(a);
  return { en: [...terms], ar: [...arabic] };
}
