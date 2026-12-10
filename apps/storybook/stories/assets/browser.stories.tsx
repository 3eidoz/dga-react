import type { Meta, StoryObj } from "@storybook/react-vite";
import { AssetBrowser } from "./asset-browser";

const meta: Meta = {
  title: "Assets/Browser",
  tags: ["!autodocs"],
  parameters: {
    wide: true,
    docs: {
      description: {
        component:
          "Browses packages/assets through its generated manifest.json, which Storybook serves at /dga-assets. Restricted assets are listed from the manifest but their files only exist on the owner's machine, so they show as not installed everywhere else.",
      },
    },
  },
};
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: (_, { globals }) => <AssetBrowser locale={String(globals.locale)} />,
};
