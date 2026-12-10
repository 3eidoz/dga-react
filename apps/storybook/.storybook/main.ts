import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  stories: ["../stories/**/*.stories.tsx"],
  addons: ["@storybook/addon-a11y", "@storybook/addon-docs"],
  framework: "@storybook/react-vite",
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
