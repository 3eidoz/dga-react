import { Link } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { t } from "./content";

const meta: Meta<typeof Link> = {
  title: "Components/Link",
  component: Link,
  parameters: {
    docs: {
      description: {
        component:
          "A native anchor. `href` is sanitised: only relative, http, https, mailto and tel URLs are kept. Links are underlined unless `standalone`. Deviation: hover and pressed colours are darker than Figma to keep text contrast. Not yet implemented: disabled style, icons. With a router link component, use the `msh-link` class and `safeUrl`.",
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Link>;

export const Variants: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale);
    return (
      <>
        <p>
          {c.readTerms} <Link href="#terms">{c.terms}</Link> {c.beforeSubmit}
        </p>
        <p>
          <Link href="#services" standalone size="md">
            {c.allServices}
          </Link>
        </p>
        <p>
          <Link href="#help" variant="neutral" size="sm">
            {c.helpCenter}
          </Link>
        </p>
        <p style={{ background: "var(--msh-semantic-action-primary-hover)", padding: "1rem" }}>
          <Link href="#help-dark" variant="on-color">
            {c.helpCenter}
          </Link>
        </p>
      </>
    );
  },
};
