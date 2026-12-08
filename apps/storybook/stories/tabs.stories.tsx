import { Tab, TabList, TabPanel, Tabs } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { t } from "./content";

const meta: Meta<typeof Tabs> = {
  title: "Components/Tabs",
  component: Tabs,
  parameters: {
    docs: {
      description: {
        component:
          'Maps to the Figma "Horizontal Tab List" and "Vertical Tab List" (Small, Medium, Large; optional icons; green indicator). Keyboard: Tab enters the list on the selected tab, arrows move and select (following the reading direction), Home and End jump, Tab again moves to the panel. Known deviations: the Figma More Tab (overflow menu) is not built; the list scrolls horizontally instead; Flush showed no difference in the export and is not exposed; icons are consumer supplied.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Tabs>;

// Original placeholder glyph. The DGA icon set is not redistributed.
const Dot = () => (
  <svg viewBox="0 0 16 16" fill="currentColor" focusable="false">
    <circle cx="8" cy="8" r="4" />
  </svg>
);

function Sample({ locale, ...props }: { locale: string } & Partial<React.ComponentProps<typeof Tabs>>) {
  const c = t(locale).tabs;
  return (
    <Tabs {...props}>
      <TabList aria-label={c.label}>
        {c.tabs.map((label, i) => (
          <Tab
            key={i}
            id={`t${i}`}
            icon={props.orientation === "vertical" ? undefined : <Dot />}
            isDisabled={i === 3}
          >
            {label}
          </Tab>
        ))}
      </TabList>
      {c.panels.map((text, i) => (
        <TabPanel key={i} id={`t${i}`}>
          <p>{text}</p>
        </TabPanel>
      ))}
    </Tabs>
  );
}

export const Sizes: Story = {
  render: (_, { globals }) => (
    <div style={{ display: "grid", gap: "2rem" }}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <Sample key={size} size={size} locale={globals.locale} />
      ))}
    </div>
  ),
};

export const Vertical: Story = {
  render: (_, { globals }) => <Sample orientation="vertical" locale={globals.locale} />,
};
