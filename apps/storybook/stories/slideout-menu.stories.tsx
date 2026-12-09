import { Button, SlideoutMenu, SlideoutMenuGroup, SlideoutMenuItem } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { t } from "./content";

const meta: Meta<typeof SlideoutMenu> = {
  title: "Components/SlideoutMenu",
  component: SlideoutMenu,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          'Maps to the Figma "Slideout Menu" (White and Gray). A modal side panel of grouped actions that slides in from the start edge (right in RTL): titled header with optional icon and description, an actions row, then labelled groups of rows. Rows are buttons (`onClick`) or links (`href`); they reuse the Menu list item look. It is not site navigation (use `NavigationDrawer`) and not `role="menu"` (ADR 0009). Known deviations: the Figma title reads 12/18 in LTR and 16/24 semibold in RTL, so 16/24 semibold is used in both (Assumption); native scrolling replaces the drawn scroll thumb; the scrim is an Assumption; the Custom Style variant (swap content) is not built, pass any content as children.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof SlideoutMenu>;

// Original placeholder glyph. No DGA icon set is redistributed.
const Dot = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" focusable="false">
    <circle cx="12" cy="12" r="5" />
  </svg>
);

function Sample({ tone, locale }: { tone: "white" | "gray"; locale: string }) {
  const c = t(locale).slideout;
  return (
    <div style={{ padding: "1rem" }}>
      <SlideoutMenu
        title={c.title}
        description={c.description}
        icon={<Dot />}
        closeLabel={c.close}
        tone={tone}
        trigger={
          <Button variant="primary" size="md">
            {c.open}
          </Button>
        }
        actions={(close) => (
          <>
            <Button variant="secondary-outline" size="md" onClick={close}>
              {c.cancel}
            </Button>
            <Button variant="primary" size="md" onClick={close}>
              {c.apply}
            </Button>
          </>
        )}
      >
        {c.groups.map((g) => (
          <SlideoutMenuGroup key={g.label} label={g.label}>
            {g.items.map((item) =>
              "href" in item ? (
                <SlideoutMenuItem key={item.label} href={item.href!}>
                  {item.label}
                </SlideoutMenuItem>
              ) : (
                <SlideoutMenuItem
                  key={item.label}
                  icon={<Dot />}
                  trail={"trail" in item ? item.trail : undefined}
                  disabled={"disabled" in item ? item.disabled : undefined}
                  onClick={() => {}}
                >
                  {item.label}
                </SlideoutMenuItem>
              ),
            )}
          </SlideoutMenuGroup>
        ))}
      </SlideoutMenu>
    </div>
  );
}

export const White: Story = { render: (_, { globals }) => <Sample tone="white" locale={globals.locale} /> };
export const Gray: Story = { render: (_, { globals }) => <Sample tone="gray" locale={globals.locale} /> };
