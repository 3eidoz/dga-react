import { Button, ToastProvider, useToast, type ToastTone } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { t } from "./content";

const meta: Meta = {
  title: "Components/Toast",
  parameters: {
    docs: {
      description: {
        component:
          'Maps to the Figma "Notification Toast" (a white card with a shadow, a type bar, a round icon, title, description, a close button and up to two actions, in five types, with a stacked mobile layout; ADR 0014). Wrap your app in `ToastProvider` inside `MashrabiyaProvider`, then call `useToast().add(...)`. The queue belongs to the provider instance, so there is no module level state and the server renders an empty region. A toast closes itself after 8 seconds (pausing while the pointer or focus is in the region) unless it has actions, which keeps it until it is closed; pass `timeout` to change either. Use a toast to confirm something the user just did. Anything the user must read or act on later is a Notification or an Alert. Known deviations and open points: toast placement (end-bottom corner, full width at the bottom on narrow screens), the enter motion (a short fade, off under reduced motion) and stacking are not in Figma; there is no exit animation; React Aria portals the region to the end of the body, so the provider\'s theme class and `lang` are copied onto the region; the icons are original placeholder glyphs; the shadow uses the 3xl token, which has a -12px spread that Figma does not show; React Aria marks each toast as an alert dialog, which the manual screen reader pass still has to judge.',
      },
    },
  },
};
export default meta;
type Story = StoryObj;

const tones: ToastTone[] = ["neutral", "info", "success", "warning", "danger"];

function Demo({ locale }: { locale: string }) {
  const c = t(locale).toast;
  const toast = useToast();
  return (
    <div className="msh-toast-demo" style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
      {tones.map((tone) => (
        <Button
          key={tone}
          variant="secondary-outline"
          size="sm"
          onClick={() =>
            toast.add(
              { title: c.title, description: c.description, tone, toneLabel: c.tones[tone] },
              { timeout: null },
            )
          }
        >
          {c.tones[tone]}
        </Button>
      ))}
      <Button
        size="sm"
        onClick={() =>
          toast.add({
            title: c.title,
            description: c.description,
            tone: "info",
            toneLabel: c.tones.info,
            actions: (
              <>
                <Button variant="secondary-outline" size="sm">
                  {c.action}
                </Button>
                <Button variant="secondary-outline" size="sm">
                  {c.secondAction}
                </Button>
              </>
            ),
          })
        }
      >
        {c.showWithActions}
      </Button>
      <Button variant="transparent" size="sm" onClick={() => toast.clear()}>
        {c.clear}
      </Button>
    </div>
  );
}

export const Types: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale).toast;
    return (
      <ToastProvider regionLabel={c.regionLabel} closeLabel={c.closeLabel}>
        <Demo locale={globals.locale} />
      </ToastProvider>
    );
  },
};
