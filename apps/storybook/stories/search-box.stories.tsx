import { SearchBox } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { t } from "./content";

const meta: Meta = {
  title: "Components/Search Box",
  parameters: {
    docs: {
      description: {
        component:
          'Maps to the Figma "Search Box" (a text field with a leading search icon, a clear icon and a trailing icon; medium and large, three styles; ADR 0015). It is a `role="search"` form: a labelled search field, a clear button that shows only while there is text, and a submit button. Without `onSearch` it is a plain GET form, so give it `action` and a `name` and it works without JavaScript; with `onSearch` it calls your function and the browser does not submit. It fetches nothing. Enter submits and Escape clears. Known deviations and open points: Figma draws no submit button and does not say what the trailing icon does, so the trailing icon here is the submit button; the icons are original placeholder glyphs; suggestions are a later layer (ADR 0015) and are not part of this component yet; the result count announcement is the consumer\'s (a polite status region next to the results).',
      },
    },
  },
};
export default meta;
type Story = StoryObj;

function Demo({ locale }: { locale: string }) {
  const c = t(locale).search;
  const [last, setLast] = useState<string | null>(null);
  return (
    <div
      style={{
        display: "grid",
        gap: "1.5rem",
        gridTemplateColumns: "minmax(0, 1fr)",
        maxInlineSize: "32rem",
      }}
    >
      <SearchBox
        label={c.label}
        description={c.description}
        placeholder={c.placeholder}
        clearLabel={c.clear}
        submitLabel={c.submit}
        name="q"
        onSearch={setLast}
      />
      <p role="status" data-testid="result">
        {last !== null && `${c.result}: ${last}`}
      </p>
      <SearchBox
        size="md"
        appearance="filled-lighter"
        label={`${c.label} (md)`}
        clearLabel={c.clear}
        submitLabel={c.submit}
        name="q2"
        defaultValue="x"
      />
      <SearchBox
        isDisabled
        label={`${c.label} (disabled)`}
        clearLabel={c.clear}
        submitLabel={c.submit}
        name="q3"
        defaultValue="x"
      />
    </div>
  );
}

export const Default: Story = {
  render: (_args, { globals }) => <Demo locale={globals.locale} />,
};
