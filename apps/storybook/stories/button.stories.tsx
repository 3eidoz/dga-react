import { Button } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { t } from "./content";

const meta: Meta<typeof Button> = {
  title: "Components/Button",
  component: Button,
  argTypes: {
    variant: {
      control: "select",
      options: [
        "primary",
        "neutral",
        "secondary-solid",
        "secondary-outline",
        "subtle",
        "transparent",
        "danger",
      ],
    },
    size: { control: "inline-radio", options: ["lg", "md", "sm"] },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Aligned with the Figma Components Library (export of 2026-11-08). Keyboard: Tab to focus, Enter or Space to activate. Do use one primary button per view. Do not use `danger` without a confirmation step. `onColor` is for dark backgrounds. `isSelected` makes a toggle button (`aria-pressed`). Icons are consumer supplied and hidden from assistive technology; an icon-only button needs `label`. `destructive` is the Figma Destructive modifier: it works on primary, secondary-solid, secondary-outline, subtle and transparent (Figma has no destructive neutral, so the type refuses it); `variant='danger'` stays and equals primary with `destructive`. Known deviations: the export has no Selected or Disabled rows for destructive buttons, so those reuse the existing rules; on-color hover and pressed share one value because the export gives only the hover state; on-color outline, subtle and transparent disabled show no fill.",
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Button>;

export const Playground: Story = {
  render: ({ variant, size, onColor, isSelected, isPending, disabled }, { globals }) => (
    <Button
      variant={variant}
      size={size}
      onColor={onColor}
      isSelected={isSelected}
      isPending={isPending}
      disabled={disabled}
    >
      {t(globals.locale).send}
    </Button>
  ),
};

export const Variants: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale);
    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}>
        <Button>{c.send}</Button>
        <Button variant="neutral">{c.save}</Button>
        <Button variant="secondary-outline">{c.cancel}</Button>
        <Button variant="subtle">{c.more}</Button>
        <Button variant="danger">{c.remove}</Button>
        <Button disabled>{c.send}</Button>
        <Button size="md">{c.send}</Button>
        <Button size="sm">{c.send}</Button>
        <Button isPending pendingLabel={c.sending}>
          {c.send}
        </Button>
      </div>
    );
  },
};

// Starts idle and turns pending for four seconds when pressed, so the pending label's live region changes
// while the page is open and a screen reader announces it. The Variants story starts pending, so it cannot.
function PendingDemo({ locale }: { locale: unknown }) {
  const [pending, setPending] = useState(false);
  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => setPending(false), 4000);
    return () => clearTimeout(timer);
  }, [pending]);
  const c = t(locale);
  return (
    <Button isPending={pending} pendingLabel={c.sending} onClick={() => setPending(true)}>
      {c.send}
    </Button>
  );
}

export const PendingOnPress: Story = { render: (_, { globals }) => <PendingDemo locale={globals.locale} /> };

const row = {
  display: "flex",
  flexWrap: "wrap",
  gap: "0.5rem",
  alignItems: "center",
  marginBlockEnd: "1rem",
} as const;
const all = ["primary", "neutral", "secondary-solid", "secondary-outline", "subtle", "transparent"] as const;

// Original placeholder glyph. The DGA icon set is not redistributed.
const Plus = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    focusable="false"
  >
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const NewStyles: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale);
    return (
      <>
        <div style={row}>
          {all.map((variant) => (
            <Button key={variant} variant={variant}>
              {c.send}
            </Button>
          ))}
        </div>
        <div style={row}>
          {all.map((variant) => (
            <Button key={variant} variant={variant} isSelected>
              {c.send}
            </Button>
          ))}
        </div>
        <div style={row}>
          {all.map((variant) => (
            <Button key={variant} variant={variant} disabled>
              {c.send}
            </Button>
          ))}
        </div>
      </>
    );
  },
};

export const OnColor: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale);
    return (
      <div style={{ background: "var(--msh-color-green-900)", padding: "1rem" }}>
        <div style={row}>
          {all.map((variant) => (
            <Button key={variant} variant={variant} onColor>
              {c.send}
            </Button>
          ))}
        </div>
        <div style={row}>
          {all.map((variant) => (
            <Button key={variant} variant={variant} onColor disabled>
              {c.send}
            </Button>
          ))}
        </div>
      </div>
    );
  },
};

export const IconsAndSizes: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale);
    return (
      <>
        {(["lg", "md", "sm"] as const).map((size) => (
          <div key={size} style={row}>
            <Button size={size} startIcon={<Plus />}>
              {c.send}
            </Button>
            <Button size={size} variant="secondary-outline" endIcon={<Plus />}>
              {c.save}
            </Button>
            <Button size={size} icon={<Plus />} label={c.more} />
            <Button size={size} variant="secondary-solid" icon={<Plus />} label={c.more} />
            <Button size={size} variant="transparent" icon={<Plus />} label={c.more} isSelected />
          </div>
        ))}
      </>
    );
  },
};

const destructiveStyles = [
  "primary",
  "secondary-solid",
  "secondary-outline",
  "subtle",
  "transparent",
] as const;

export const Destructive: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale);
    return (
      <>
        <div style={row}>
          {destructiveStyles.map((variant) => (
            <Button key={variant} variant={variant} destructive>
              {c.remove}
            </Button>
          ))}
        </div>
        <div style={row}>
          {destructiveStyles.map((variant) => (
            <Button key={variant} variant={variant} destructive disabled>
              {c.remove}
            </Button>
          ))}
        </div>
        <div style={{ background: "var(--msh-color-green-900)", padding: "1rem" }}>
          <div style={row}>
            {destructiveStyles.map((variant) => (
              <Button key={variant} variant={variant} destructive onColor>
                {c.remove}
              </Button>
            ))}
          </div>
        </div>
      </>
    );
  },
};
