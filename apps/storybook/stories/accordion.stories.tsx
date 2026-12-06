import { Accordion, AccordionItem } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { t } from "./content";

const meta: Meta<typeof Accordion> = {
  title: "Components/Accordion",
  component: Accordion,
  parameters: {
    docs: {
      description: {
        component:
          'Maps to the Figma "Accordion" (three sizes, leading or trailing icon, flush). Built on React Aria `DisclosureGroup`: each title is a button inside a heading, so keyboard (Tab, Enter, Space) and `aria-expanded` and `aria-controls` come from the library. The heading `level` is a required prop. Known deviations: the export shows no distinct hover or pressed style, so none is drawn; title sizes are 14/20 semibold at sm and md and 16/24 medium at lg, because the export is inconsistent for lg; the chevron is a CSS shape, not the DGA icon. The DGA expandable Card type is not built; it is still to be decided whether it composes this component.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Accordion>;

const gap = { display: "grid", gap: "2rem", maxInlineSize: "40rem" } as const;

export const Sizes: Story = {
  render: (_, { globals }) => {
    const items = t(globals.locale).accordion.items;
    return (
      <div style={gap}>
        {(["sm", "md", "lg"] as const).map((size) => (
          <Accordion key={size} size={size} defaultExpandedKeys={["q0"]}>
            {items.slice(0, 2).map((item, i) => (
              <AccordionItem key={i} id={`q${i}`} level={2} title={item.q}>
                {item.a}
              </AccordionItem>
            ))}
          </Accordion>
        ))}
      </div>
    );
  },
};

export const Variations: Story = {
  render: (_, { globals }) => {
    const { items, long } = t(globals.locale).accordion;
    return (
      <div style={gap}>
        <Accordion iconPosition="start" allowsMultipleExpanded defaultExpandedKeys={["q0", "q1"]}>
          {items.slice(0, 3).map((item, i) => (
            <AccordionItem key={i} id={`q${i}`} level={2} title={item.q}>
              {item.a}
            </AccordionItem>
          ))}
        </Accordion>
        <Accordion flush defaultExpandedKeys={["q0"]}>
          <AccordionItem id="q0" level={2} title={items[0]!.q}>
            {items[0]!.a}
          </AccordionItem>
          <AccordionItem id="q3" level={2} title={items[3]!.q} isDisabled>
            {items[3]!.a}
          </AccordionItem>
          <AccordionItem id="long" level={2} title={long}>
            {items[1]!.a}
          </AccordionItem>
        </Accordion>
      </div>
    );
  },
};
