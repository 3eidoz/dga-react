import { Button, DropdownMenu, DropdownMenuItem, DropdownMenuSection } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { t } from "./content";

const meta: Meta<typeof DropdownMenu> = {
  title: "Components/DropdownMenu",
  component: DropdownMenu,
  parameters: {
    docs: {
      description: {
        component:
          'Maps to the Figma "Dropdown" trigger (Button-menu) and the "Menu" list (sections with a group label, items with a lead icon and a trail). Keyboard: Enter, Space or Arrow Down opens on the first item, arrows move, typing jumps, Enter runs the action, Escape closes and focus returns to the trigger. For a value in a form, use DropdownInput instead. Known deviations: the Figma divider #cbd5e1 is not in the palette, so neutral 300 is used; the Button and Switch trail elements are not offered, because a control inside a menu item is not accessible; icons are consumer supplied.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof DropdownMenu>;

// Original placeholder glyphs. The DGA icon set is not redistributed.
const Glyph = ({ d }: { d: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    focusable="false"
  >
    <path d={d} />
  </svg>
);
const Chevron = () => <Glyph d="M6 9l6 6 6-6" />;

export const Sections: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale).menu;
    return (
      <DropdownMenu
        trigger={
          <Button variant="secondary-outline" endIcon={<Chevron />}>
            {c.actions}
          </Button>
        }
      >
        <DropdownMenuSection title={c.request}>
          <DropdownMenuItem id="edit" icon={<Glyph d="M4 20h4L19 9l-4-4L4 16z" />}>
            {c.edit}
          </DropdownMenuItem>
          <DropdownMenuItem id="duplicate" isDisabled icon={<Glyph d="M8 8h11v11H8zM5 16V5h11" />}>
            {c.duplicate}
          </DropdownMenuItem>
          <DropdownMenuItem id="download" icon={<Glyph d="M12 4v11m-5-5l5 5 5-5M5 20h14" />} trail="PDF">
            {c.download}
          </DropdownMenuItem>
        </DropdownMenuSection>
        <DropdownMenuSection title={c.danger}>
          <DropdownMenuItem id="withdraw" icon={<Glyph d="M6 6l12 12M18 6L6 18" />}>
            {c.withdraw}
          </DropdownMenuItem>
        </DropdownMenuSection>
      </DropdownMenu>
    );
  },
};

export const Selection: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale).menu;
    return (
      <DropdownMenu
        selectionMode="single"
        defaultSelectedKeys={["newest"]}
        placement="bottom end"
        trigger={
          <Button variant="secondary-outline" endIcon={<Chevron />}>
            {c.sort}
          </Button>
        }
      >
        <DropdownMenuItem id="newest">{c.newest}</DropdownMenuItem>
        <DropdownMenuItem id="oldest">{c.oldest}</DropdownMenuItem>
        <DropdownMenuItem id="status" trail={c.count}>
          {c.status}
        </DropdownMenuItem>
      </DropdownMenu>
    );
  },
};
