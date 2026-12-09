import {
  Button,
  NavigationDrawer,
  NavigationDrawerDivider,
  NavigationDrawerGroup,
  NavigationDrawerLink,
  NavigationDrawerNav,
  type NavigationDrawerTone,
} from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactElement } from "react";
import { t } from "./content";

const meta: Meta<typeof NavigationDrawerNav> = {
  title: "Components/NavigationDrawer",
  component: NavigationDrawerNav,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          'Maps to the Figma "Nav Drawer" (White, Gray and Green; Overlay). `NavigationDrawerNav` is the 256px panel for a docked sidebar; `NavigationDrawer` puts it in a modal dialog that slides in from the start edge (right in RTL), with focus trapped, Escape and scrim press to close, and focus returned to the trigger. Parent rows are native `details` disclosures. Known deviations: the selected label uses green 700 because Figma\'s green 600 on gray 200 is 3.84:1 (needs 4.5:1); the White and Gray overlay surfaces are solid, not translucent with a blur; on Green the selected fill is white at 20% plus a start bar (Figma 30% gives about 4.2:1); the Gray tone is neutral 100 (the Figma fill reads as white at 50%, an Assumption); the external-link icon is not built; the level 2 items follow Figma, deeper levels are not supported.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof NavigationDrawerNav>;

// Original placeholder glyphs and logo. No DGA artwork is redistributed.
const Dot = () => (
  <svg viewBox="0 0 16 16" fill="currentColor" focusable="false">
    <circle cx="8" cy="8" r="4" />
  </svg>
);
const Logo = ({ label }: { label: string }) => (
  <svg role="img" aria-label={label} width="104" height="36" viewBox="0 0 104 36">
    <rect width="104" height="36" rx="4" fill="#d2d6db" />
    <rect x="10" y="10" width="16" height="16" rx="8" fill="#6c737f" />
    <rect x="32" y="14" width="60" height="8" rx="4" fill="#9da4ae" />
  </svg>
);

function Items({ locale }: { locale: string }) {
  const c = t(locale).drawer;
  return (
    <>
      <NavigationDrawerLink href="#" icon={<Dot />} current>
        {c.home}
      </NavigationDrawerLink>
      <NavigationDrawerGroup label={c.services} icon={<Dot />} defaultExpanded>
        {c.serviceLinks.map((l) => (
          <NavigationDrawerLink key={l} href="#">
            {l}
          </NavigationDrawerLink>
        ))}
      </NavigationDrawerGroup>
      <NavigationDrawerLink href="#" icon={<Dot />} badge="3">
        {c.news}
      </NavigationDrawerLink>
      <NavigationDrawerDivider />
      <NavigationDrawerLink href="#" icon={<Dot />} disabled>
        {c.archive}
      </NavigationDrawerLink>
      <NavigationDrawerLink href="#" icon={<Dot />}>
        {c.help}
      </NavigationDrawerLink>
    </>
  );
}

function Docked({ tone, locale }: { tone: NavigationDrawerTone; locale: string }) {
  const c = t(locale).drawer;
  return (
    <div style={{ display: "flex", minBlockSize: "32rem" }}>
      <NavigationDrawerNav label={c.navLabel} tone={tone} header={<Logo label={c.logo} />}>
        <Items locale={locale} />
      </NavigationDrawerNav>
    </div>
  );
}

const docked = (tone: NavigationDrawerTone): Story => ({
  render: (_, { globals }): ReactElement => <Docked tone={tone} locale={globals.locale} />,
});

export const White: Story = docked("white");
export const Gray: Story = docked("gray");
export const Green: Story = docked("green");

export const InModal: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale).drawer;
    return (
      <div style={{ padding: "1rem" }}>
        <NavigationDrawer
          label={c.label}
          navLabel={c.navLabel}
          closeLabel={c.close}
          header={<Logo label={c.logo} />}
          trigger={
            <Button variant="primary" size="md">
              {c.open}
            </Button>
          }
        >
          <Items locale={globals.locale} />
        </NavigationDrawer>
      </div>
    );
  },
};
