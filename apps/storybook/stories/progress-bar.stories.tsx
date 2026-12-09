import { ProgressBar } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { t } from "./content";

const meta: Meta<typeof ProgressBar> = {
  title: "Components/Progress Bar",
  component: ProgressBar,
  parameters: {
    docs: {
      description: {
        component:
          'Maps to the Figma "Progress Bar" (linear: Small 4px, Medium 8px, Large 16px with the figure inside the fill; Primary and Neutral; error and success states with helper text). A server component: a `div` with `role="progressbar"` and a visible name. Leave `value` out for an indeterminate bar. Pass `valueText` in the page language, because the component does not know the locale. A `status` needs `helperText`, so the state is never carried by colour alone. Known deviations: the Figma Small bar has no track fill in the export, so it uses the same track as the other sizes; the feedback icon next to the helper text is left to the consumer; the success fill is success 700 because white 12px text on the Figma #079455 is below 4.5:1; the circular variant is a separate component (Radial Stepper).',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof ProgressBar>;

const stack = { display: "grid", gap: "1.5rem", maxInlineSize: "20rem" } as const;

export const SizesAndTones: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale).progress;
    return (
      <div style={stack}>
        {(["sm", "md", "lg"] as const).map((size) => (
          <ProgressBar key={size} size={size} label={c.fileName} value={50} valueText={c.value(50)} />
        ))}
        {(["sm", "md", "lg"] as const).map((size) => (
          <ProgressBar
            key={size}
            size={size}
            tone="neutral"
            label={c.fileName}
            value={20}
            valueText={c.value(20)}
          />
        ))}
      </div>
    );
  },
};

export const States: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale).progress;
    return (
      <div style={stack}>
        <ProgressBar label={c.uploading} helperText={c.waiting} />
        <ProgressBar label={c.uploading} value={0} valueText={c.value(0)} />
        <ProgressBar
          label={c.fileName}
          value={100}
          valueText={c.value(100)}
          size="lg"
          status="success"
          helperText={c.done}
        />
        <ProgressBar
          label={c.fileName}
          value={30}
          valueText={c.value(30)}
          size="lg"
          status="error"
          helperText={c.failed}
        />
        <ProgressBar label={c.fileName} labelHidden value={65} valueText={c.value(65)} />
      </div>
    );
  },
};
