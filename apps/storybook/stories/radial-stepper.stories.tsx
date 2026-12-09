import { RadialStepper, type RadialStepperSize } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { t } from "./content";

const meta: Meta<typeof RadialStepper> = {
  title: "Components/Radial Stepper",
  component: RadialStepper,
  parameters: {
    docs: {
      description: {
        component:
          'Maps to the Figma "Radial Stepper" (ring sizes 40 to 120, Primary and Neutral, On-Color). A server component. The ring is decorative and `aria-hidden`; the position is the required `progressText` ("2 of 4") printed inside it, in the page language. Known deviations: the Figma title sizes do not follow one scale, so titles are 14px at 40 and 48, 16px at 64 and 80, and 20px at 120 (an assumption); the centre text scale for each ring size is also an assumption, because only 80px is read (18/28), and at 40 and 48px it is 10px on one line so it fits inside the ring; the Figma "Previous:" line is hidden in the export and is not built; the arc mirrors in RTL; the ring is 9% of its diameter thick, from the 80px reading.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof RadialStepper>;

const sizes: RadialStepperSize[] = [40, 48, 64, 80, 120];
const col = { display: "grid", gap: "1.5rem", justifyItems: "start" } as const;

export const Sizes: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale).radial;
    return (
      <div style={col}>
        {sizes.map((size) => (
          <RadialStepper
            key={size}
            size={size}
            current={2}
            total={4}
            progressText={c.progress(2, 4)}
            title={c.title}
            description={c.description}
            next={c.next}
          />
        ))}
      </div>
    );
  },
};

export const Tones: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale).radial;
    const common = { total: 4, title: c.title, description: c.description, next: c.next };
    return (
      <div style={col}>
        <RadialStepper {...common} current={1} progressText={c.progress(1, 4)} />
        <RadialStepper {...common} current={3} tone="neutral" progressText={c.progress(3, 4)} />
        <RadialStepper {...common} current={4} progressText={c.progress(4, 4)} />
        <div style={{ background: "var(--msh-color-green-600)", padding: "1rem" }}>
          <RadialStepper {...common} current={2} onColor progressText={c.progress(2, 4)} />
        </div>
      </div>
    );
  },
};
