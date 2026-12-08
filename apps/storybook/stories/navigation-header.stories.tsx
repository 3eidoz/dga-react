import { Button, NavigationHeader, NavigationHeaderLink } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { t } from "./content";

const meta: Meta<typeof NavigationHeader> = {
  title: "Components/NavigationHeader",
  component: NavigationHeader,
  parameters: {
    layout: "fullscreen",
    wide: true,
    docs: {
      description: {
        component:
          'Maps to the Figma "Nav Header" (UI Shell). Renders `header` with a labelled `nav` (ADR 0009). Below 960px the links move behind a disclosure button; without JavaScript they stay visible and wrap. Known deviations: the Figma sub-menu (mega menu) and the utility menu that collects actions below 960px are not built yet; actions are consumer `Button` or `Link` elements; no DGA logo or identifier ships.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof NavigationHeader>;

// Original placeholder logo. No DGA artwork is redistributed.
const Logo = ({ label }: { label: string }) => (
  <a href="#">
    <svg role="img" aria-label={label} width="125" height="42" viewBox="0 0 125 42">
      <rect width="125" height="42" rx="4" fill="#f3f4f6" />
      <rect x="12" y="13" width="16" height="16" rx="8" fill="#6c737f" />
      <rect x="36" y="17" width="72" height="8" rx="4" fill="#9da4ae" />
    </svg>
  </a>
);

function Sample({ locale, fullWidth }: { locale: string; fullWidth?: boolean }) {
  const c = t(locale).navHeader;
  return (
    <NavigationHeader
      label={c.label}
      menuLabel={c.menu}
      fullWidth={fullWidth}
      logo={<Logo label={c.logo} />}
      actions={
        <>
          <span lang={locale.startsWith("ar") ? "en" : "ar"}>
            <Button variant="transparent" size="md">
              {c.language}
            </Button>
          </span>
          <Button variant="primary" size="md">
            {c.signIn}
          </Button>
        </>
      }
    >
      {c.links.map((label, i) => (
        <NavigationHeaderLink key={label} href="#" current={i === 0}>
          {label}
        </NavigationHeaderLink>
      ))}
    </NavigationHeader>
  );
}

export const Default: Story = {
  render: (_, { globals }) => <Sample locale={globals.locale} />,
};

export const FullWidth: Story = {
  render: (_, { globals }) => <Sample locale={globals.locale} fullWidth />,
};
