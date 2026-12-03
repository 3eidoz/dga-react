import { Alert, Button } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { t } from "./content";

const meta: Meta<typeof Alert> = {
  title: "Components/Alert",
  component: Alert,
  parameters: {
    docs: {
      description: {
        component:
          'Maps to the Figma "Inline Alert". Set `announce` only for messages that appear after load. Icons are placeholders, not the DGA icon set. Not yet implemented: action row, white background style.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Alert>;

const tones = ["info", "success", "warning", "danger", "neutral"] as const;

export const Tones: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale);
    return (
      <>
        {tones.map((tone) => (
          <Alert key={tone} tone={tone} toneLabel={c.tones[tone]} title={c[tone]}>
            {c.infoBody}
          </Alert>
        ))}
      </>
    );
  },
};

function Dismissible({ locale }: { locale: unknown }) {
  const [open, setOpen] = useState(true);
  const c = t(locale);
  if (!open) return <Button onClick={() => setOpen(true)}>{c.more}</Button>;
  return (
    <Alert title={c.info} onDismiss={() => setOpen(false)} dismissLabel={c.close}>
      {c.infoBody}
    </Alert>
  );
}

export const Dismiss: Story = { render: (_, { globals }) => <Dismissible locale={globals.locale} /> };
