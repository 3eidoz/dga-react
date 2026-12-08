import { Button, Modal } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { t } from "./content";

const meta: Meta<typeof Modal> = {
  title: "Components/Modal",
  component: Modal,
  parameters: {
    docs: {
      description: {
        component:
          'Maps to the Figma "Modal" (header with optional featured icon and close button, body, actions; Center align; Mobile). Focus moves into the dialog and stays there, Escape closes, and focus returns to the trigger. The page behind is hidden from assistive technology and does not scroll. Use `role="alertdialog"` for confirmations. Known deviations: the scrim colour is an Assumption (black at 50%), because Figma has no overlay on a public page; on narrow screens the actions stack in DOM order, so the primary action is last, not first as in the Figma Mobile variant; icons are consumer supplied.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Modal>;

// Original placeholder glyph. The DGA icon set is not redistributed.
const Warning = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    focusable="false"
  >
    <path d="M12 8v5M12 16.5v.01" />
    <circle cx="12" cy="12" r="9" />
  </svg>
);

export const Confirmation: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale).modal;
    return (
      <Modal
        role="alertdialog"
        title={c.title}
        closeLabel={c.close}
        icon={<Warning />}
        trigger={<Button destructive>{c.open}</Button>}
        tertiaryAction={
          <Button variant="transparent" size="md">
            {c.learn}
          </Button>
        }
        actions={(close) => (
          <>
            <Button variant="secondary-outline" size="md" onClick={close}>
              {c.cancel}
            </Button>
            <Button destructive size="md" onClick={close}>
              {c.confirm}
            </Button>
          </>
        )}
      >
        {c.body}
      </Modal>
    );
  },
};

export const Centered: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale).modal;
    return (
      <Modal
        align="center"
        isDismissable
        title={c.infoTitle}
        closeLabel={c.close}
        trigger={<Button variant="secondary-outline">{c.openInfo}</Button>}
        actions={(close) => (
          <Button size="md" onClick={close}>
            {c.ok}
          </Button>
        )}
      >
        {c.infoBody}
      </Modal>
    );
  },
};
