import { Button, Tooltip, type TooltipPlacement } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { t } from "./content";

const meta: Meta<typeof Tooltip> = {
  title: "Components/Tooltip",
  component: Tooltip,
  parameters: {
    docs: {
      description: {
        component:
          'Maps to the Figma "Tooltip" (light and Inverted, beak placement, optional title and icon). Opens on hover and keyboard focus, closes on Escape, and describes its trigger. Touch users do not get it, so it must never hold information needed to finish a task. Known deviations: placement is logical (start and end) and flips when there is no room, so the beak alignment variants are not exposed; the 18px icon is consumer supplied.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Tooltip>;

const row = { display: "flex", flexWrap: "wrap", gap: "1rem", paddingBlock: "6rem 1rem" } as const;

// Original placeholder glyph. The DGA icon set is not redistributed.
const Info = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" focusable="false">
    <circle cx="12" cy="12" r="9" fillOpacity="0.2" />
    <rect x="11" y="10" width="2" height="7" rx="1" />
    <circle cx="12" cy="7.5" r="1.2" />
  </svg>
);

export const Styles: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale).tooltip;
    return (
      <div style={row}>
        <Tooltip content={c.text} title={c.title} icon={<Info />} defaultOpen>
          <Button variant="secondary-outline">{c.trigger}</Button>
        </Tooltip>
        <Tooltip content={c.short} inverted>
          <Button>{c.save}</Button>
        </Tooltip>
      </div>
    );
  },
};

const placements: TooltipPlacement[] = ["top", "bottom", "start", "end"];

export const Placements: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale).tooltip;
    return (
      <div style={{ ...row, justifyContent: "center" }}>
        {placements.map((p) => (
          <Tooltip key={p} content={c.short} placement={p} inverted={p === "bottom" || p === "end"}>
            <Button variant="secondary-outline">{c.placements[p]}</Button>
          </Tooltip>
        ))}
      </div>
    );
  },
};
