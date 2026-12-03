import { Radio, RadioGroup } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { t } from "./content";

const meta: Meta<typeof RadioGroup> = {
  title: "Components/Radio",
  component: RadioGroup,
  parameters: {
    docs: {
      description: {
        component:
          "Built on React Aria `RadioGroup`. Arrow keys follow the `I18nProvider` locale, not the DOM `dir` attribute. Deviations: the invalid style is not copied from Figma and read-only has no distinct resting style.",
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof RadioGroup>;

export const UnmatchedValues: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale);
    return (
      <>
        <button type="button">{c.send}</button>
        <RadioGroup label={c.delivery} defaultValue="">
          <Radio value="sms">{c.sms}</Radio>
          <Radio value="email">{c.email}</Radio>
        </RadioGroup>
        <RadioGroup label={c.delivery} defaultValue="email">
          <Radio value="sms">{c.sms}</Radio>
          <Radio value="email" isDisabled>
            {c.email}
          </Radio>
        </RadioGroup>
      </>
    );
  },
};

function ClearAndReset({ locale }: { locale: unknown }) {
  const c = t(locale);
  const [value, setValue] = useState<string | null>("");
  const options = (
    <>
      <Radio value="sms">{c.sms}</Radio>
      <Radio value="email">{c.email}</Radio>
      <Radio value="post">{c.post}</Radio>
    </>
  );
  return (
    <>
      <button type="button" id="clear" onClick={() => setValue(null)}>
        {c.cancel}
      </button>
      <RadioGroup label={c.delivery} value={value} onChange={setValue}>
        {options}
      </RadioGroup>
      <form style={{ display: "grid", gap: "1rem" }}>
        <button type="reset">{c.remove}</button>
        <RadioGroup label={c.delivery} name="reset-demo">
          {options}
        </RadioGroup>
        <button type="button">{c.send}</button>
      </form>
    </>
  );
}

export const ClearingTheValue: Story = {
  render: (_, { globals }) => <ClearAndReset locale={globals.locale} />,
};

export const States: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale);
    const options = (variant: "primary" | "neutral" = "primary") => (
      <>
        <Radio value="sms" variant={variant}>
          {c.sms}
        </Radio>
        <Radio value="email" variant={variant} description={c.emailHelp}>
          {c.email}
        </Radio>
        <Radio value="post" variant={variant} isDisabled>
          {c.post}
        </Radio>
      </>
    );
    return (
      <>
        <RadioGroup label={c.delivery} description={c.deliveryHelp} defaultValue="sms" isRequired>
          {options()}
        </RadioGroup>
        <RadioGroup label={c.delivery} errorMessage={c.deliveryError} isInvalid>
          {options()}
        </RadioGroup>
        <RadioGroup label={c.delivery} orientation="horizontal" defaultValue="email">
          {options("neutral")}
        </RadioGroup>
        <RadioGroup label={c.delivery} isReadOnly defaultValue="sms">
          {options()}
        </RadioGroup>
      </>
    );
  },
};
