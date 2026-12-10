import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { StorybookConfig } from "@storybook/react-vite";

const assets = fileURLToPath(new URL("../../../packages/assets/", import.meta.url));
// A mount whose folder is missing would stop the build, and a clean clone has no restricted folders.
const mount = (dir: string) =>
  existsSync(`${assets}${dir}`)
    ? [{ from: `../../../packages/assets/${dir}`, to: `/dga-assets/${dir === "dist/browser" ? "" : dir}` }]
    : [];

const config: StorybookConfig = {
  stories: ["../stories/**/*.stories.tsx"],
  addons: ["@storybook/addon-a11y", "@storybook/addon-docs"],
  framework: "@storybook/react-vite",
  // The asset browser reads manifest.json and the exported files (see docs/governance/dga-assets.md).
  // Only the folders it needs are mounted, so the generated icon modules in dist/ are not copied. Restricted files
  // exist only on a machine that ran `pnpm assets:sync`, so a CI build from a clean clone has none of them: only
  // publish a Storybook that CI built. The restricted images are about half a gigabyte, so they are mounted only
  // when DGA_ASSETS_IMAGES is set, which `pnpm storybook` does.
  staticDirs: [
    ...[
      "dist/browser",
      "icons",
      "logos",
      "fonts",
      "restricted/icons",
      "restricted/logos",
      "restricted/fonts",
    ].flatMap(mount),
    ...(process.env.DGA_ASSETS_IMAGES ? ["images", "restricted/images"].flatMap(mount) : []),
  ],
  core: { disableTelemetry: true },
  storySorts: [
    {
      order: [
        "Foundations",
        ["Overview", "Color system", "Typography", "Spacing and radius", "Elevation", "Icons"],
        "Components",
      ],
    },
  ],
};
export default config;
