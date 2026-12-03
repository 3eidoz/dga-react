import { rm } from "node:fs/promises";
import StyleDictionary from "style-dictionary";

await rm(new URL("./dist", import.meta.url), { recursive: true, force: true });

const sd = new StyleDictionary({
  usesDtcg: true,
  source: ["src/*.tokens.json"],
  log: { warnings: "error", verbosity: "default", errors: { brokenReferences: "throw" } },
  platforms: {
    css: {
      transforms: ["attribute/cti", "name/kebab"],
      prefix: "dga",
      buildPath: "dist/",
      files: [
        {
          destination: "tokens.css",
          format: "css/variables",
          // Zero specificity, so consumer overrides always win. Declared on :root only: redeclaring
          // on subtrees would silently discard brand overrides made on :root.
          options: { selector: ":where(:root)", outputReferences: true },
        },
      ],
    },
    js: {
      transforms: ["attribute/cti", "name/camel"],
      buildPath: "dist/",
      files: [
        { destination: "tokens.js", format: "javascript/es6" },
        { destination: "tokens.d.ts", format: "typescript/es6-declarations" },
        { destination: "tokens.json", format: "json/nested" },
      ],
    },
  },
});
await sd.buildAllPlatforms();
