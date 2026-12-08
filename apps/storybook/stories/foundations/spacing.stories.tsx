import type { Meta, StoryObj } from "@storybook/react-vite";
import type { CSSProperties } from "react";
import { ft } from "./content";
import { group, px, type Token } from "./data";
import { FigmaNote } from "./figma-note";
import "./foundations.css";

const meta: Meta = {
  title: "Foundations/Spacing and radius",
  tags: ["!autodocs"],
  parameters: { wide: true },
};
export default meta;

// The space scale is keyed 0, 0-5, 1, 2 ... 16; sort it by size, not by key.
const space = group("space").sort((a, b) => parseFloat(a.value) - parseFloat(b.value));
const radius = group("radius");
const border = group("border-width");

const Label = ({ token }: { token: Token }) => (
  <span dir="ltr">
    <code>{token.cssVar}</code> <span className="sg-muted">{px(token.value)}</span>
  </span>
);

function SpacingPage({ locale }: { locale: unknown }) {
  const c = ft(locale).spacing;
  return (
    <div className="sg-page">
      <p>{c.intro}</p>

      <section aria-labelledby="sg-space">
        <h2 id="sg-space">{c.space}</h2>
        <ul className="sg-scale">
          {space.map((token) => (
            <li key={token.cssVar} data-token={token.cssVar}>
              <Label token={token} />
              <span className="sg-bar" style={{ "--sg-size": `var(${token.cssVar})` } as CSSProperties} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="sg-radius">
        <h2 id="sg-radius">{c.radius}</h2>
        <ul className="sg-tiles">
          {radius.map((token) => (
            <li key={token.cssVar} className="sg-tile" data-token={token.cssVar}>
              <span className="sg-box" style={{ borderRadius: `var(${token.cssVar})` }} />
              <Label token={token} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="sg-border">
        <h2 id="sg-border">{c.border}</h2>
        <ul className="sg-tiles">
          {border.map((token) => (
            <li key={token.cssVar} className="sg-tile" data-token={token.cssVar}>
              <span
                className="sg-box"
                style={{
                  borderWidth: `var(${token.cssVar})`,
                  borderColor: "var(--msh-semantic-text-default)",
                }}
              />
              <Label token={token} />
            </li>
          ))}
        </ul>
      </section>
      <FigmaNote locale={locale} page="spacing" />
    </div>
  );
}

export const SpacingAndRadius: StoryObj = {
  render: (_, { globals }) => <SpacingPage locale={globals.locale} />,
};
