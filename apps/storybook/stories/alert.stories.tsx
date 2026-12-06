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
          'Maps to the Figma "Inline Alert". Set `announce` only for messages that appear after load. Icons are placeholders, not the DGA icon set. `appearance="white"` keeps a white fill and a neutral title (Figma "Background Color: White"). `actions` takes buttons and sits under the message; on screens up to 40rem they stack at full width (Figma "Mobile"). Known deviations: placeholder icons; the 40rem breakpoint is my choice; the action buttons are whatever `Button`s the consumer passes.',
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

export const WhiteAndActions: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale);
    const actions = (
      <>
        <Button variant="secondary-solid" size="md">
          {c.alertActions.details}
        </Button>
        <Button variant="transparent" size="md">
          {c.alertActions.dismiss}
        </Button>
      </>
    );
    return (
      <>
        {tones.map((tone) => (
          <Alert key={tone} tone={tone} appearance="white" toneLabel={c.tones[tone]} title={c[tone]}>
            {c.infoBody}
          </Alert>
        ))}
        <Alert tone="info" title={c.info} actions={actions}>
          {c.infoBody}
        </Alert>
        <Alert
          tone="danger"
          appearance="white"
          title={c.danger}
          actions={actions}
          onDismiss={() => {}}
          dismissLabel={c.close}
        >
          {c.infoBody}
        </Alert>
      </>
    );
  },
};
