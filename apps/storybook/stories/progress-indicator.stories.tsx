import { ProgressIndicator, ProgressIndicatorStep } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { t } from "./content";

const meta: Meta<typeof ProgressIndicator> = {
  title: "Components/Progress Indicator",
  component: ProgressIndicator,
  parameters: {
    docs: {
      description: {
        component:
          'Maps to the Figma "Progress Indicator (Steps)" (horizontal and vertical; numbered circles or dots; completed, current and upcoming). A server component: `ol > li` with `aria-current="step"` on the current step and a status in words on every step (`statusLabel` is required). Known deviations: steps are not links or buttons, because the Figma hover and focus variants do not say what they would do, so nothing here takes focus; the upcoming number is neutral 500 instead of the Figma neutral 300, which is 1.46:1 on white; the tick is drawn in CSS; circle numbers come from the list position and use Arabic-Indic digits under `lang="ar"`.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof ProgressIndicator>;

const wrap = { maxInlineSize: "52rem", display: "grid", gap: "2.5rem" } as const;

function Steps({
  locale,
  ...rest
}: {
  locale: string;
  orientation?: "horizontal" | "vertical";
  variant?: "circles" | "dots";
}) {
  const c = t(locale).steps;
  return (
    <ProgressIndicator label={c.label} {...rest}>
      <ProgressIndicatorStep title={c.one} description={c.oneText} status="completed" statusLabel={c.done} />
      <ProgressIndicatorStep title={c.two} description={c.twoText} status="current" statusLabel={c.current} />
      <ProgressIndicatorStep
        title={c.three}
        description={c.threeText}
        status="upcoming"
        statusLabel={c.upcoming}
      />
      <ProgressIndicatorStep
        title={c.four}
        description={c.fourText}
        status="upcoming"
        statusLabel={c.upcoming}
      />
    </ProgressIndicator>
  );
}

export const Horizontal: Story = {
  render: (_, { globals }) => (
    <div style={wrap}>
      <Steps locale={globals.locale} />
      <Steps locale={globals.locale} variant="dots" />
    </div>
  ),
};

export const Vertical: Story = {
  render: (_, { globals }) => (
    <div style={wrap}>
      <Steps locale={globals.locale} orientation="vertical" />
      <Steps locale={globals.locale} orientation="vertical" variant="dots" />
    </div>
  ),
};
