import { Link, Notification, type NotificationTone } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { t } from "./content";

const meta: Meta<typeof Notification> = {
  title: "Components/Notification",
  component: Notification,
  parameters: {
    docs: {
      description: {
        component:
          'Maps to the Figma "Notification" (a 56px page-wide strip in five styles with an icon, a bold lead, a message, optional actions and a close button; ADR 0014). It is a separate component from `Alert`: use `Alert` inside content and `Notification` across the page. `danger` is the Figma "Critical" style. It has no live role unless you set `live`, and then only for a notification added after the page has loaded. Known deviations: the icons are original placeholder glyphs; the neutral line is the display text color (#111927 token, Figma #161616); the strip wraps its message and actions on narrow screens, which Figma does not draw; the Figma Link and Button actions are supplied by you as plain children; whether the banner is fixed at the top or sits in the page flow is not specified, so it sits in the flow.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Notification>;

const tones: NotificationTone[] = ["info", "success", "warning", "danger", "neutral"];
const stack = { display: "grid", gap: "1rem" } as const;

export const Tones: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale).notification;
    return (
      <div style={stack}>
        {tones.map((tone) => (
          <Notification key={tone} tone={tone} lead={c.lead} toneLabel={c.tones[tone]}>
            {c.message}
          </Notification>
        ))}
        <Notification
          tone="info"
          lead={c.lead}
          toneLabel={c.tones.info}
          actions={<Link href="#details">{c.action}</Link>}
        >
          {c.message}
        </Notification>
      </div>
    );
  },
};

function DismissibleDemo({ locale }: { locale: string }) {
  const c = t(locale).notification;
  const [open, setOpen] = useState(true);
  return (
    <div style={stack}>
      <button type="button" data-testid="before">
        {c.action}
      </button>
      {open ? (
        <Notification
          tone="warning"
          lead={c.lead}
          toneLabel={c.tones.warning}
          dismissLabel={c.dismiss}
          onDismiss={() => setOpen(false)}
        >
          {c.message}
        </Notification>
      ) : (
        <output data-testid="closed">closed</output>
      )}
      <button type="button" data-testid="after">
        {c.action}
      </button>
    </div>
  );
}

export const Dismissible: Story = {
  render: (_, { globals }) => <DismissibleDemo locale={globals.locale} />,
};
