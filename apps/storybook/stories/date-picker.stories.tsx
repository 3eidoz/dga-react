import { DatePicker } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { t } from "./content";

const meta: Meta<typeof DatePicker> = {
  title: "Components/Date Picker",
  component: DatePicker,
  parameters: {
    docs: {
      description: {
        component:
          'Maps to the Figma "Date Picker" (field with a calendar button; 40px field and the three appearances; calendar with selected, today, outside-month and disabled days). Built on React Aria DatePicker (ADR 0010). The value in and out is a Gregorian `YYYY-MM-DD` string; Hijri (Umm al-Qura) is a display calendar chosen with the `calendar` prop and is never inferred from the locale, because the server and the browser can disagree about the `ar-SA` default. The Umm al-Qura table covers Hijri 1300 to 1600 (Gregorian 1882 to 2174). Known deviations: single dates only (the Figma Range, the quick options column, the second calendar and the actions footer are not built); there is no year dropdown, only the previous and next month buttons; the field has no "DD/MM/YY" placeholder text, because React Aria shows one placeholder per segment and a two-digit year is ambiguous across calendars (owner decision D5); the helper text about automatic Hijri or Gregorian detection is not built, because how it should work is not specified; in the Hijri calendar the day segment accepts 30 in a 29 day month and does not commit it (React Aria behaviour; the grid never offers the day); the calendar glyph is drawn in CSS.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof DatePicker>;

const stack = { display: "grid", gap: "1.5rem", maxInlineSize: "22rem" } as const;

export const Calendars: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale).datePicker;
    return (
      <div style={stack}>
        <DatePicker
          label={c.label}
          description={c.description}
          calendarButtonLabel={c.calendarButton}
          defaultValue="2026-12-09"
        />
        <DatePicker
          label={c.label}
          description={c.description}
          calendarButtonLabel={c.calendarButton}
          calendar="islamic-umalqura"
          defaultValue="2026-12-09"
        />
        <DatePicker label={c.label} description={c.description} calendarButtonLabel={c.calendarButton} />
      </div>
    );
  },
};

export const States: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale).datePicker;
    const common = { label: c.label, calendarButtonLabel: c.calendarButton, defaultValue: "2026-12-09" };
    return (
      <div style={stack}>
        <DatePicker {...common} appearance="filled-darker" size="md" />
        <DatePicker {...common} appearance="filled-lighter" />
        <DatePicker {...common} isInvalid errorMessage={c.error} />
        <DatePicker {...common} isDisabled />
        <DatePicker {...common} isReadOnly />
        <DatePicker {...common} isRequired minValue="2026-12-01" maxValue="2026-12-31" />
      </div>
    );
  },
};

function ControlledDemo({ locale }: { locale: string }) {
  const c = t(locale).datePicker;
  const [value, setValue] = useState<string | null>("2026-12-09");
  return (
    <div style={stack}>
      <DatePicker
        label={c.label}
        calendarButtonLabel={c.calendarButton}
        value={value}
        onChange={setValue}
        name="birth-date"
      />
      <output data-testid="date-value">{value ?? ""}</output>
    </div>
  );
}

/** Controlled: the string value is the only thing the page handles. */
export const Controlled: Story = {
  render: (_, { globals }) => <ControlledDemo locale={globals.locale} />,
};
