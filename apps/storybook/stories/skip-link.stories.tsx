import { SkipLink } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { t } from "./content";

const meta: Meta<typeof SkipLink> = {
  title: "Components/SkipLink",
  component: SkipLink,
  parameters: {
    docs: {
      description: {
        component:
          "Community extension (COM-010): the DGA library has no skip link. Render it first in `body` and point it at the main landmark, which needs `tabIndex={-1}`. Hidden until it receives keyboard focus (WCAG 2.4.1). Styled from the primary action colour; not a DGA design.",
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof SkipLink>;

export const Default: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale).skip;
    return (
      <>
        <SkipLink href="#story-main">{c.link}</SkipLink>
        <p>{c.hint}</p>
        <main id="story-main" tabIndex={-1}>
          <h2>{c.main}</h2>
        </main>
      </>
    );
  },
};
