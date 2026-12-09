import { Button, SecondNavigationHeader, SecondNavigationHeaderLink } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { t } from "./content";

const meta: Meta<typeof SecondNavigationHeader> = {
  title: "Components/SecondNavigationHeader",
  component: SecondNavigationHeader,
  parameters: {
    layout: "fullscreen",
    wide: true,
    docs: {
      description: {
        component:
          'Maps to the Figma "Second Nav Header" (Gray and Primary). A 40px strip under the main header: a labelled `nav` of links with optional icons, and icon buttons at the end. It renders a `div`, not a second `header`, so the page keeps one banner (ADR 0009), and its label must differ from the main navigation\'s. On the primary tone use `onColor` buttons. Known deviations: the on-color divider alpha is an Assumption (white at 30%); icons are consumer supplied.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof SecondNavigationHeader>;

// Original placeholder glyph. No DGA icon set is redistributed.
const Dot = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" focusable="false">
    <circle cx="12" cy="12" r="5" />
  </svg>
);

function Sample({ tone, locale }: { tone: "gray" | "primary"; locale: string }) {
  const c = t(locale).secondNav;
  const onColor = tone === "primary";
  return (
    <SecondNavigationHeader
      label={c.label}
      tone={tone}
      actions={
        <>
          <Button variant="transparent" size="sm" onColor={onColor} icon={<Dot />} label={c.search} />
          <Button variant="transparent" size="sm" onColor={onColor} icon={<Dot />} label={c.settings} />
        </>
      }
    >
      {c.links.map((label, i) => (
        <SecondNavigationHeaderLink key={label} href="#" icon={<Dot />} current={i === 0}>
          {label}
        </SecondNavigationHeaderLink>
      ))}
    </SecondNavigationHeader>
  );
}

export const Gray: Story = {
  render: (_, { globals }) => <Sample tone="gray" locale={globals.locale} />,
};

export const Primary: Story = {
  render: (_, { globals }) => <Sample tone="primary" locale={globals.locale} />,
};
