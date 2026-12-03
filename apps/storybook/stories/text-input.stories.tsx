import { TextInput } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { t } from "./content";

const meta: Meta<typeof TextInput> = {
  title: "Components/TextInput",
  component: TextInput,
  parameters: {
    docs: {
      description: {
        component:
          'Built on React Aria `TextField`. The label is required. Use `inputDirection="ltr"` for phone numbers and identifiers. Deviation: the resting border is darker than Figma to reach 3:1 contrast. Not yet implemented: prefix and suffix, filled styles.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof TextInput>;

export const States: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale);
    return (
      <>
        <TextInput
          label={c.idLabel}
          description={c.idHelp}
          isRequired
          inputMode="numeric"
          inputDirection="ltr"
        />
        <TextInput
          label={c.idLabel}
          errorMessage={c.idError}
          isInvalid
          defaultValue="10234"
          inputDirection="ltr"
        />
        <TextInput label={c.mobile} description={c.mobileHelp} type="tel" inputDirection="ltr" size="md" />
        <TextInput label={c.name} isDisabled />
      </>
    );
  },
};
