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
          'Built on React Aria `TextField`. The label is required. Use `inputDirection="ltr"` for phone numbers and identifiers. Deviation: the resting border is darker than Figma to reach 3:1 contrast. `appearance` tints the field; filled fields keep their border because the fill alone is about 1.1:1 on white (WCAG 1.4.11), where Figma draws none. `addonStart`, `addonEnd` and `startIcon` are decorative and hidden from assistive technology, so say the same thing in the label (GOV.UK does the same). Figma has the addon boxes but shows them in no exported variant, so their divider line is a community choice. Textarea and DropdownInput do not take `appearance` yet.',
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

const col = { display: "grid", gap: "1.25rem", maxInlineSize: "28rem" } as const;
// Original placeholder glyph. The DGA icon set is not redistributed.
const Magnifier = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    focusable="false"
  >
    <circle cx="11" cy="11" r="6" />
    <path d="M16 16l4 4" />
  </svg>
);

export const Appearances: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale);
    return (
      <div style={col}>
        <TextInput label={c.name} />
        <TextInput label={c.name} appearance="filled-darker" />
        <TextInput label={c.name} appearance="filled-lighter" defaultValue={c.cities[0]} />
        <TextInput label={c.idLabel} appearance="filled-darker" errorMessage={c.idError} isInvalid />
        <TextInput label={c.name} appearance="filled-darker" isDisabled />
      </div>
    );
  },
};

export const Addons: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale);
    return (
      <div style={col}>
        <TextInput
          label={c.inputs.phone}
          description={c.inputs.phoneHelp}
          addonStart={c.inputs.prefix}
          type="tel"
          inputDirection="ltr"
        />
        <TextInput
          label={c.inputs.amount}
          addonEnd={c.inputs.suffix}
          inputMode="decimal"
          inputDirection="ltr"
        />
        <TextInput label={c.inputs.search} startIcon={<Magnifier />} appearance="filled-darker" size="md" />
        <TextInput
          label={c.inputs.phone}
          addonStart={c.inputs.prefix}
          type="tel"
          inputDirection="ltr"
          errorMessage={c.idError}
          isInvalid
        />
        <TextInput label={c.inputs.phone} addonStart={c.inputs.prefix} isDisabled />
      </div>
    );
  },
};
