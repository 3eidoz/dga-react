import { readFile, rm } from "node:fs/promises";
import StyleDictionary from "style-dictionary";

await rm(new URL("./dist", import.meta.url), { recursive: true, force: true });

// The component tokens are also emitted per group (components/button.css and so on) and the rest as core.css, so
// the styles package can load only the groups a stylesheet uses (ADR 0013). tokens.css stays complete.
const groups = Object.keys(
  JSON.parse(await readFile(new URL("./src/component.tokens.json", import.meta.url), "utf8")),
);
const isComponent = (token) => token.filePath.endsWith("component.tokens.json");
const rootOptions = { selector: ":where(:root)", outputReferences: true };

const sd = new StyleDictionary({
  usesDtcg: true,
  source: ["src/*.tokens.json"],
  // Component files reference core variables (var(--msh-space-1)) on purpose, so a theme override on a primitive
  // still flows into them. Style Dictionary warns about references that point outside a split file; broken
  // references still throw.
  log: { warnings: "warn", verbosity: "default", errors: { brokenReferences: "throw" } },
  platforms: {
    css: {
      transforms: ["attribute/cti", "name/kebab"],
      prefix: "msh",
      buildPath: "dist/",
      files: [
        {
          destination: "tokens.css",
          format: "css/variables",
          // Zero specificity, so consumer overrides always win. Declared on :root only: redeclaring
          // on subtrees would silently discard brand overrides made on :root.
          options: rootOptions,
        },
        {
          destination: "core.css",
          format: "css/variables",
          filter: (token) => !isComponent(token),
          options: rootOptions,
        },
        ...groups.map((group) => ({
          destination: `components/${group}.css`,
          format: "css/variables",
          filter: (token) => isComponent(token) && token.path[0] === group,
          options: rootOptions,
        })),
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
