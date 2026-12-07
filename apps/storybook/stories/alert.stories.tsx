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
          'Maps to the Figma "Inline Alert". Set `announce` only for messages that appear after load. When the close button removes the alert, focus moves to the next focusable element, or the previous one; focus something yourself in `onDismiss` to choose another target. Icons are placeholders, not the DGA icon set. `appearance="white"` keeps a white fill and a neutral title (Figma "Background Color: White"). `actions` takes buttons and sits under the message; on screens up to 40rem they stack at full width (Figma "Mobile"). Known deviations: placeholder icons; the 40rem breakpoint is my choice; the action buttons are whatever `Button`s the consumer passes.',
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

// Closing the alert moves focus to the next control, the button below, instead of dropping it to the page.
function Dismissible({ locale }: { locale: unknown }) {
  const [open, setOpen] = useState(true);
  const c = t(locale);
  return (
    <div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
      {open && (
        <Alert title={c.info} onDismiss={() => setOpen(false)} dismissLabel={c.close}>
          {c.infoBody}
        </Alert>
      )}
      <Button variant="secondary-outline" onClick={() => setOpen(true)}>
        {c.showAlert}
      </Button>
    </div>
  );
}

export const Dismiss: Story = { render: (_, { globals }) => <Dismissible locale={globals.locale} /> };

// Both alerts appear only after a button press, so a screen reader should announce them without moving focus.
// The assertive one is inserted with role="alert". The polite one goes into a role="status" container that
// is on the page from the start, as the `announce` documentation asks. Each press inserts the alert again.
function Live({ locale }: { locale: unknown }) {
  const [failed, setFailed] = useState(0);
  const [saved, setSaved] = useState(0);
  const c = t(locale);
  return (
    <div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        <Button onClick={() => setFailed((n) => n + 1)}>{c.send}</Button>
        <Button variant="secondary-outline" onClick={() => setSaved((n) => n + 1)}>
          {c.save}
        </Button>
      </div>
      {failed > 0 && (
        <Alert key={failed} tone="danger" toneLabel={c.tones.danger} title={c.danger} announce="assertive">
          {c.live.dangerBody}
        </Alert>
      )}
      <div role="status">
        {saved > 0 && <Alert key={saved} tone="success" toneLabel={c.tones.success} title={c.live.saved} />}
      </div>
    </div>
  );
}

export const LiveAlerts: Story = { render: (_, { globals }) => <Live locale={globals.locale} /> };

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
