import { Tag, type TagTone } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { t } from "./content";

const meta: Meta<typeof Tag> = {
  title: "Components/Tag",
  component: Tag,
  parameters: {
    docs: {
      description: {
        component:
          'Maps to the Figma "Tag" (tones, outline, rounded, three sizes). A static label: not clickable or removable (that is the DGA interactive tag). Known deviations: the Figma export does not resolve font sizes per variant, so text is 12px at md and sm and 10px at xs (owner decision, unverified); the pill radius is the full radius token; the website describes different styles (standard and status types) than Figma; icons are supplied by the consumer. `on-color` needs a dark background: on the brand green 600 its white text on the 20% white fill measures below 4.5:1 at 12px, so the Figma style itself fails AA there.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Tag>;

const tones = ["neutral", "success", "danger", "warning", "info"] as const;
const row = { display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBlockEnd: "1rem" } as const;

// Original placeholder glyph. The DGA icon set is not redistributed.
const Dot = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" focusable="false">
    <circle cx="12" cy="12" r="6" />
  </svg>
);

export const Tones: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale);
    const label = (tone: TagTone) => (tone === "on-color" ? c.tags.onColor : c.tags[tone]);
    return (
      <>
        <div style={row}>
          {tones.map((tone) => (
            <Tag key={tone} tone={tone}>
              {label(tone)}
            </Tag>
          ))}
        </div>
        <div style={row}>
          {tones.map((tone) => (
            <Tag key={tone} tone={tone} outline>
              {label(tone)}
            </Tag>
          ))}
        </div>
        <div style={{ ...row, background: "var(--msh-color-neutral-800)", padding: "1rem" }}>
          <Tag tone="on-color">{c.tags.onColor}</Tag>
          <Tag tone="on-color" outline>
            {c.tags.onColor}
          </Tag>
        </div>
      </>
    );
  },
};

export const SizesAndShapes: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale);
    return (
      <>
        {(["md", "sm", "xs"] as const).map((size) => (
          <div key={size} style={row}>
            <Tag size={size} tone="success">
              {c.tags.success}
            </Tag>
            <Tag size={size} tone="info" rounded startIcon={<Dot />}>
              {c.tags.info}
            </Tag>
            <Tag size={size} tone="warning" endIcon={<Dot />}>
              {c.tags.warning}
            </Tag>
            <Tag size={size} tone="success" icon={<Dot />} label={c.tagIconOnly} />
            <Tag size={size} tone="danger" rounded icon={<Dot />} label={c.tags.danger} />
          </div>
        ))}
        <div style={{ maxInlineSize: "20rem" }}>
          <Tag tone="neutral">{c.tagLong}</Tag>
        </div>
      </>
    );
  },
};
