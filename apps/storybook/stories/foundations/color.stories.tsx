import { TextInput } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type CSSProperties } from "react";
import { ft } from "./content";
import { byStep, componentGroups, contrast, figmaName, group, isColor, type Token } from "./data";
import { FigmaNote } from "./figma-note";
import "./foundations.css";

const meta: Meta = {
  title: "Foundations/Color system",
  tags: ["!autodocs"],
  parameters: { wide: true },
};
export default meta;

const white = "#ffffff";
const dark = "#161616"; // --msh-color-black, the default text colour

const palette = group("color");
const families = [...new Set(palette.map((token) => token.path[1]!))];
const alphaFamilies = [
  ...new Set(palette.filter((token) => token.path[1] === "alpha").map((token) => token.path[2]!)),
];
const semantic = group("semantic");
const semanticGroups = [...new Set(semantic.map((token) => token.path[1]!))];
const components = componentGroups.map(
  (name) => [name, group(name).filter((token) => isColor(token.value))] as const,
);

function Swatch({ token, c, figma }: { token: Token; c: ReturnType<typeof ft>["color"]; figma: string }) {
  const onFigma = figmaName(token);
  const onWhite = contrast(token.value, white);
  const onDark = contrast(token.value, dark);
  return (
    <li className="sg-swatch" data-token={token.cssVar}>
      {/* The chip paints the variable, not the value, so a theme override shows here too. */}
      <div className="sg-chip" style={{ "--sg-color": `var(${token.cssVar})` } as CSSProperties} />
      <span className="sg-swatch__name" dir="ltr">
        {token.path.slice(1).join(".")}
      </span>
      <code dir="ltr">{token.cssVar}</code>
      <code dir="ltr">{token.value}</code>
      {onFigma && (
        <span className="sg-muted">
          {figma} <span dir="ltr">{onFigma}</span>
        </span>
      )}
      {onWhite === undefined || onDark === undefined ? (
        <span className="sg-muted">{c.translucent}</span>
      ) : (
        <ul className="sg-ratios">
          <li>
            {c.onWhite} <span dir="ltr">{onWhite}:1</span>
          </li>
          <li>
            {c.onDark} <span dir="ltr">{onDark}:1</span>
          </li>
        </ul>
      )}
    </li>
  );
}

function Swatches({
  tokens,
  c,
  figma,
}: {
  tokens: Token[];
  c: ReturnType<typeof ft>["color"];
  figma: string;
}) {
  return (
    <ul className="sg-swatches">
      {tokens.map((token) => (
        <Swatch key={token.cssVar} token={token} c={c} figma={figma} />
      ))}
    </ul>
  );
}

function ColorPage({ locale }: { locale: unknown }) {
  const all = ft(locale);
  const c = all.color;
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const match = (token: Token) => !q || token.cssVar.includes(q) || token.value.toLowerCase().includes(q);
  const shown = [...semantic, ...palette, ...components.flatMap(([, tokens]) => tokens)].filter(match).length;

  const block = (key: string, title: string, tokens: Token[]) => {
    const visible = tokens.filter(match);
    return visible.length > 0 ? (
      <div key={key}>
        <h3 dir="ltr">{title}</h3>
        <Swatches tokens={visible} c={c} figma={all.figma.figmaName} />
      </div>
    ) : null;
  };

  return (
    <div className="sg-page">
      <section>
        <p>{c.intro}</p>
        <ul className="sg-list">
          <li>
            {c.usage[0]} <code dir="ltr">color: var(--msh-semantic-text-default);</code>
          </li>
          <li>{c.usage[1]}</li>
          <li>{c.usage[2]}</li>
        </ul>
        <div className="sg-toolbar">
          <TextInput
            label={c.filter}
            type="search"
            value={query}
            onChange={setQuery}
            placeholder="green-600, #1b8354"
          />
          {/* Present from the first render, so the new count is announced politely as the filter changes. */}
          <p role="status" className="sg-muted" data-shown={shown}>
            {c.count(shown)}
          </p>
        </div>
        {shown === 0 && <p>{c.none}</p>}
      </section>

      <section aria-labelledby="sg-semantic">
        <h2 id="sg-semantic">{all.color.semantic}</h2>
        <p>{c.semanticNote}</p>
        {semanticGroups.map((name) =>
          block(
            name,
            name,
            semantic.filter((token) => token.path[1] === name),
          ),
        )}
      </section>

      <section aria-labelledby="sg-palette">
        <h2 id="sg-palette">{c.palette}</h2>
        <p>{c.paletteNote}</p>
        {block(
          "base",
          "white, black",
          palette.filter((token) => token.path.length === 2),
        )}
        {families
          .filter((name) => palette.some((token) => token.path[1] === name && token.path.length === 3))
          .map((name) =>
            block(
              name,
              name,
              palette.filter((token) => token.path[1] === name && token.path.length === 3).sort(byStep),
            ),
          )}
        {/* Translucent colours: color.alpha.<family>.<percent>. */}
        {alphaFamilies.map((name) =>
          block(
            `alpha-${name}`,
            `alpha.${name}`,
            palette.filter((token) => token.path[1] === "alpha" && token.path[2] === name).sort(byStep),
          ),
        )}
      </section>

      <section aria-labelledby="sg-components">
        <h2 id="sg-components">{c.components}</h2>
        <p>{c.componentsNote}</p>
        {components.map(([name, tokens]) => block(name, name, tokens))}
      </section>
      <FigmaNote locale={locale} page="color" />
    </div>
  );
}

export const ColorSystem: StoryObj = { render: (_, { globals }) => <ColorPage locale={globals.locale} /> };
