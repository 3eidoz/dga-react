import {
  Button,
  Card,
  CardActions,
  CardContent,
  CardIcon,
  CardMedia,
  CardTags,
  CardTitle,
  Tag,
  type CardEffect,
} from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { t } from "./content";

const meta: Meta<typeof Card> = {
  title: "Components/Card",
  component: Card,
  parameters: {
    docs: {
      description: {
        component:
          'Maps to the Figma "Card", type Default only. Expandable cards belong with the Accordion work and selectable cards embed a Checkbox; neither is implemented, and so the hover, focus and disabled states (which exist only on those types) are not either. The title level is a required prop because only the page knows the outline. Icons and images are placeholders, not DGA artwork.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Card>;

const effects: CardEffect[] = ["shadow", "stroke", "none"];
const grid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 16rem), 1fr))",
  gap: "1.5rem",
} as const;

// Original placeholder glyphs. The DGA icon set and imagery are not redistributed.
const Glyph = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    focusable="false"
  >
    <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Photo = ({ label }: { label: string }) => (
  <svg viewBox="0 0 320 160" role="img" aria-label={label}>
    <rect width="320" height="160" fill="#dff6e7" />
    <path d="M0 160l90-70 70 50 60-40 100 60z" fill="#88d8ad" />
  </svg>
);

export const Effects: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale).card;
    return (
      <div style={{ ...grid, padding: "0.5rem" }}>
        {effects.map((effect) => (
          <Card key={effect} effect={effect}>
            <CardContent>
              <CardTitle level={2}>{c.effects[effect]}</CardTitle>
              <p>{c.body}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  },
};

export const Composition: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale).card;
    const tags = t(globals.locale).tags;
    return (
      <div style={{ ...grid, padding: "0.5rem" }}>
        <Card>
          <CardMedia>
            <Photo label={c.imageAlt} />
          </CardMedia>
          <CardIcon>
            <Glyph />
          </CardIcon>
          <CardContent>
            <CardTitle level={2}>{c.title}</CardTitle>
            <p>{c.body}</p>
          </CardContent>
          <CardTags>
            <Tag size="sm" tone="success">
              {tags.success}
            </Tag>
            <Tag size="sm">{tags.neutral}</Tag>
          </CardTags>
          <CardActions>
            <Button variant="secondary-outline">{t(globals.locale).more}</Button>
            <Button>{c.start}</Button>
          </CardActions>
        </Card>
        <Card effect="stroke">
          <CardContent>
            <CardTitle level={2}>{c.long}</CardTitle>
          </CardContent>
        </Card>
      </div>
    );
  },
};
