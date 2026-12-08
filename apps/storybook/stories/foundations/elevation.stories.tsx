import type { Meta, StoryObj } from "@storybook/react-vite";
import { ft } from "./content";
import { group } from "./data";
import { FigmaNote } from "./figma-note";
import "./foundations.css";

const meta: Meta = {
  title: "Foundations/Elevation",
  tags: ["!autodocs"],
  parameters: { wide: true },
};
export default meta;

const shadows = group("shadow");

function ElevationPage({ locale }: { locale: unknown }) {
  const c = ft(locale).elevation;
  return (
    <div className="sg-page">
      <p>{c.intro}</p>
      <ul className="sg-tiles">
        {shadows.map((token) => (
          <li key={token.cssVar} className="sg-tile" data-token={token.cssVar}>
            <span
              className="sg-box"
              style={{
                boxShadow: `var(${token.cssVar})`,
                borderColor: "var(--msh-semantic-border-subtle)",
                borderRadius: "var(--msh-radius-md)",
              }}
            />
            <code dir="ltr">{token.cssVar}</code>
            <code dir="ltr" className="sg-muted">
              {token.value}
            </code>
          </li>
        ))}
      </ul>
      <FigmaNote locale={locale} page="elevation" />
    </div>
  );
}

export const Elevation: StoryObj = { render: (_, { globals }) => <ElevationPage locale={globals.locale} /> };
