import { Textarea } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { t } from "./content";

const meta: Meta<typeof Textarea> = {
  title: "Components/Textarea",
  component: Textarea,
  parameters: {
    docs: {
      description: {
        component:
          "Built on React Aria `TextField` with a native textarea. Resizes vertically only. `appearance` offers the Figma filled-darker and filled-lighter fills. Not yet implemented: read-only, character count.",
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Textarea>;

export const States: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale);
    return (
      <>
        <Textarea label={c.details} description={c.detailsHelp} isRequired />
        <Textarea label={c.details} errorMessage={c.detailsError} isInvalid />
        <Textarea label={c.details} isDisabled />
      </>
    );
  },
};

export const Appearances: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale);
    return (
      <>
        <Textarea label={c.details} />
        <Textarea label={c.details} appearance="filled-darker" />
        <Textarea label={c.details} appearance="filled-lighter" />
        <Textarea label={c.details} appearance="filled-darker" errorMessage={c.detailsError} isInvalid />
        <Textarea label={c.details} appearance="filled-darker" isDisabled />
      </>
    );
  },
};
