import { Checkbox, CheckboxGroup } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { t } from "./content";

const meta: Meta<typeof Checkbox> = {
  title: "Components/Checkbox",
  component: Checkbox,
  parameters: {
    docs: {
      description: {
        component:
          "Built on React Aria `CheckboxField` and `CheckboxGroup`. A parent checkbox with `isIndeterminate` is controlled by your code. Deviations: the invalid style is not copied from Figma, read-only has no distinct resting style, and the check mark is drawn in CSS. In a required group each item is announced as required until one is selected. Not yet implemented: circle style.",
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Checkbox>;

export const States: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale);
    return (
      <>
        <Checkbox description={c.agreeHelp} isRequired>
          {c.agree}
        </Checkbox>
        <Checkbox errorMessage={c.agreeError} isInvalid>
          {c.agree}
        </Checkbox>
        <Checkbox defaultSelected size="sm">
          {c.email}
        </Checkbox>
        <Checkbox defaultSelected size="xs" variant="neutral">
          {c.sms}
        </Checkbox>
        <Checkbox isReadOnly defaultSelected>
          {c.post}
        </Checkbox>
        <Checkbox isDisabled>{c.post}</Checkbox>
        <Checkbox isDisabled defaultSelected>
          {c.email}
        </Checkbox>
      </>
    );
  },
};

function SelectAll({ locale }: { locale: unknown }) {
  const c = t(locale);
  const all = ["sms", "email", "post"] as const;
  const [selected, setSelected] = useState<string[]>(["sms"]);
  // Derived during render: no second state value or effect to keep in step.
  const isAll = selected.length === all.length;
  return (
    <>
      <Checkbox
        isSelected={isAll}
        isIndeterminate={!isAll && selected.length > 0}
        onChange={(on) => setSelected(on ? [...all] : [])}
      >
        {c.allChannels}
      </Checkbox>
      <CheckboxGroup label={c.channels} description={c.channelsHelp} value={selected} onChange={setSelected}>
        {all.map((id) => (
          <Checkbox key={id} value={id}>
            {c[id]}
          </Checkbox>
        ))}
      </CheckboxGroup>
    </>
  );
}

export const Group: Story = { render: (_, { globals }) => <SelectAll locale={globals.locale} /> };
