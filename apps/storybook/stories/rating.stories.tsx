import { Rating, RatingDisplay } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { t } from "./content";

const meta: Meta = {
  title: "Components/Rating",
  parameters: {
    docs: {
      description: {
        component:
          'Maps to the Figma "Rating" (five stars in three sizes, with Normal, Half, Selected and Pressed stars and a Brand style; ADR 0017). Figma does not say how the rating is used, so it is two components. `Rating` is a form control: a group of radio buttons drawn as stars, with whole values only, arrow key movement, a form value under `name` and an accessible name per star that you supply with `starLabel` (for example "3 of 5"). `RatingDisplay` is a read-only image with a text label and supports half values for an average. Known deviations and open points: the star is an original placeholder glyph; the default star color is gold and the brand style is green, which are guesses because the export names no colors; Figma shows no focus, disabled or label, so those follow the other form controls; the hover fill appears for a mouse only; the manual screen reader pass has to confirm that the radio group reads as a rating.',
      },
    },
  },
};
export default meta;
type Story = StoryObj;

function Input({ locale }: { locale: string }) {
  const c = t(locale).rating;
  const [value, setValue] = useState<number | null>(3);
  return (
    <div style={{ display: "grid", gap: "1.5rem", gridTemplateColumns: "minmax(0, 1fr)" }}>
      {(["lg", "md", "sm"] as const).map((size) => (
        <Rating
          key={size}
          size={size}
          label={`${c.label} (${size})`}
          name={`rating-${size}`}
          value={size === "md" ? value : undefined}
          defaultValue={size === "md" ? undefined : 2}
          onChange={size === "md" ? setValue : undefined}
          starLabel={`{value} ${c.of} {max}`}
        />
      ))}
      <Rating
        tone="brand"
        label={`${c.label} (brand)`}
        defaultValue={4}
        starLabel={`{value} ${c.of} {max}`}
      />
      <Rating
        isDisabled
        label={`${c.label} (disabled)`}
        defaultValue={2}
        starLabel={`{value} ${c.of} {max}`}
      />
    </div>
  );
}

function Display({ locale }: { locale: string }) {
  const c = t(locale).rating;
  return (
    <div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
      {[5, 4.5, 3.5, 0].map((value) => (
        <div key={value} style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <RatingDisplay value={value} label={`${c.average}: ${value} ${c.of} 5`} />
          <span aria-hidden="true">{value}</span>
        </div>
      ))}
      <RatingDisplay value={4.5} size="lg" tone="brand" label={`${c.display}: 4.5 ${c.of} 5`} />
      <RatingDisplay value={2} size="sm" label={`${c.display}: 2 ${c.of} 5`} />
    </div>
  );
}

export const Interactive: Story = {
  render: (_args, { globals }) => <Input locale={globals.locale} />,
};

export const ReadOnly: Story = {
  render: (_args, { globals }) => <Display locale={globals.locale} />,
};
