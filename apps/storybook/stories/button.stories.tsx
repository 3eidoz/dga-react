import { Button } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { t } from "./content";

const meta: Meta<typeof Button> = {
  title: "Components/Button",
  component: Button,
  argTypes: {
    variant: { control: "select", options: ["primary", "neutral", "secondary-outline", "subtle", "danger"] },
    size: { control: "inline-radio", options: ["lg", "md", "sm"] },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Aligned with the Figma Components Library (export of 2026-11-08). Keyboard: Tab to focus, Enter or Space to activate. Do use one primary button per view. Do not use `danger` without a confirmation step. Not yet implemented: secondary-solid, transparent, on-color, icon-only.",
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Button>;

export const Playground: Story = {
  render: (args, { globals }) => <Button {...args}>{t(globals.locale).send}</Button>,
};

export const Variants: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale);
    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}>
        <Button>{c.send}</Button>
        <Button variant="neutral">{c.save}</Button>
        <Button variant="secondary-outline">{c.cancel}</Button>
        <Button variant="subtle">{c.more}</Button>
        <Button variant="danger">{c.remove}</Button>
        <Button disabled>{c.send}</Button>
        <Button size="md">{c.send}</Button>
        <Button size="sm">{c.send}</Button>
        <Button isPending pendingLabel={c.sending}>
          {c.send}
        </Button>
      </div>
    );
  },
};
