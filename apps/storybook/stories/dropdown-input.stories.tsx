import { DropdownInput, DropdownItem } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { t } from "./content";

const meta: Meta<typeof DropdownInput> = {
  title: "Components/DropdownInput",
  component: DropdownInput,
  parameters: {
    docs: {
      description: {
        component:
          "Single selection, built on React Aria `Select`. The list is rendered at the end of the document, so theme variables set on a subtree do not reach it. Deviation: the resting border is darker than Figma. `appearance` offers the Figma filled-darker and filled-lighter fills. Not yet implemented: multiple selection, group labels, search, icons and read-only.",
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof DropdownInput>;

export const States: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale);
    const options = c.cities.map((city, index) => (
      <DropdownItem key={city} id={`city-${index}`} isDisabled={index === 3}>
        {city}
      </DropdownItem>
    ));
    const shared = { label: c.city, placeholder: c.cityPlaceholder };
    return (
      <>
        <DropdownInput {...shared} description={c.cityHelp} isRequired>
          {options}
        </DropdownInput>
        <DropdownInput {...shared} errorMessage={c.cityError} isInvalid>
          {options}
        </DropdownInput>
        <DropdownInput {...shared} size="md" defaultValue="city-1">
          {options}
        </DropdownInput>
        <DropdownInput {...shared} isDisabled>
          {options}
        </DropdownInput>
      </>
    );
  },
};

export const Appearances: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale);
    const options = c.cities.map((city, index) => (
      <DropdownItem key={city} id={`city-${index}`}>
        {city}
      </DropdownItem>
    ));
    const shared = { label: c.city, placeholder: c.cityPlaceholder };
    return (
      <>
        <DropdownInput {...shared}>{options}</DropdownInput>
        <DropdownInput {...shared} appearance="filled-darker">
          {options}
        </DropdownInput>
        <DropdownInput {...shared} appearance="filled-lighter" defaultValue="city-1">
          {options}
        </DropdownInput>
        <DropdownInput {...shared} appearance="filled-darker" errorMessage={c.cityError} isInvalid>
          {options}
        </DropdownInput>
        <DropdownInput {...shared} appearance="filled-darker" isDisabled>
          {options}
        </DropdownInput>
      </>
    );
  },
};
