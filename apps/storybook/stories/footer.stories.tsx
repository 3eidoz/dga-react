import { Button, Footer, FooterGroup, FooterLegal, FooterNav, Link } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { t } from "./content";

const meta: Meta<typeof Footer> = {
  title: "Components/Footer",
  component: Footer,
  parameters: {
    layout: "fullscreen",
    wide: true,
    docs: {
      description: {
        component:
          'Maps to the Figma "Footer" (Default and Dark green; 600+ and below 600). Composition only: pass `Link` and `Button` elements, with `variant="on-color"` links and `onColor` buttons on the dark tone. Each group gets a heading (level 2 by default) and a list. Known deviations: the six-column grid is an auto-fill grid of equal columns, so the count follows the width; the sample text is neutral and no logos ship, because the Figma sample names DGA.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Footer>;

// Original placeholder glyph and logo. No DGA artwork is redistributed.
const Dot = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" focusable="false">
    <circle cx="12" cy="12" r="5" />
  </svg>
);
const Logo = ({ label }: { label: string }) => (
  <svg role="img" aria-label={label} width="125" height="42" viewBox="0 0 125 42">
    <rect width="125" height="42" rx="4" fill="#fff" />
    <rect x="12" y="13" width="16" height="16" rx="8" fill="#6c737f" />
    <rect x="36" y="17" width="72" height="8" rx="4" fill="#9da4ae" />
  </svg>
);

function Sample({ tone, locale }: { tone: "default" | "dark"; locale: string }) {
  const c = t(locale).footer;
  const dark = tone === "dark";
  const variant = dark ? "on-color" : "neutral";
  return (
    <Footer tone={tone}>
      <FooterNav label={c.nav}>
        {c.groups.map((g) => (
          <FooterGroup key={g.title} title={g.title}>
            {g.links.map((l) => (
              <Link key={l} variant={variant} size="sm" href="#">
                {l}
              </Link>
            ))}
          </FooterGroup>
        ))}
        <FooterGroup title={c.social} layout="inline">
          {[1, 2, 3].map((n) => (
            <Button
              key={n}
              variant="secondary-outline"
              size="md"
              onColor={dark}
              icon={<Dot />}
              label={c.network(n)}
            />
          ))}
        </FooterGroup>
        <FooterGroup title={c.tools} layout="inline">
          <Button variant="secondary-outline" size="md" onColor={dark} icon={<Dot />} label={c.contrast} />
          <Button variant="secondary-outline" size="md" onColor={dark} icon={<Dot />} label={c.zoom} />
        </FooterGroup>
      </FooterNav>
      <FooterLegal
        caption={c.caption}
        links={c.legal.map((l) => (
          <Link key={l} variant={variant} size="sm" href="#">
            {l}
          </Link>
        ))}
        extraLinks={
          <Link variant={variant} size="sm" href="#">
            {c.sitemap}
          </Link>
        }
        logos={<Logo label={c.logo} />}
      />
    </Footer>
  );
}

export const Default: Story = {
  render: (_, { globals }) => <Sample tone="default" locale={globals.locale} />,
};
export const DarkGreen: Story = {
  render: (_, { globals }) => <Sample tone="dark" locale={globals.locale} />,
};
