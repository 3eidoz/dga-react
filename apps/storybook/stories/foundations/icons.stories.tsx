import { Button, TextInput } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { ft } from "./content";
import { componentGroups, group, px } from "./data";
import { FigmaNote } from "./figma-note";
import "./foundations.css";

const meta: Meta = {
  title: "Foundations/Icons",
  tags: ["!autodocs"],
  parameters: { wide: true },
};
export default meta;

const Svg = ({ d, className }: { d: string; className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
    className={className}
  >
    <path d={d} />
  </svg>
);

// The SVG paths are copies of the ones in alert.tsx and card-interactive.tsx; the end-to-end suite checks that
// this list and the components draw the same set. The CSS glyphs use the components' own public classes.
type Glyph = { name: string; source: "svg" | "css"; usedIn: string; mirrors?: boolean; draw: ReactNode };
const glyphs: Glyph[] = [
  { name: "info", source: "svg", usedIn: "Alert (info, neutral)", draw: <Svg d="M12 11v6M12 7.5v.01" /> },
  { name: "success", source: "svg", usedIn: "Alert (success)", draw: <Svg d="M7 12.5l3.5 3.5L17 9" /> },
  { name: "warning", source: "svg", usedIn: "Alert (warning)", draw: <Svg d="M12 7v6M12 16.5v.01" /> },
  { name: "danger", source: "svg", usedIn: "Alert (danger)", draw: <Svg d="M8.5 8.5l7 7M15.5 8.5l-7 7" /> },
  { name: "close", source: "svg", usedIn: "Alert (dismiss)", draw: <Svg d="M7 7l10 10M17 7L7 17" /> },
  { name: "chevron-down", source: "svg", usedIn: "ExpandableCard", draw: <Svg d="M6 9l6 6 6-6" /> },
  {
    name: "chevron-down",
    source: "css",
    usedIn: "Accordion",
    draw: <span className="msh-accordion__chevron" />,
  },
  {
    name: "chevron-down",
    source: "css",
    usedIn: "DropdownInput",
    draw: <span className="msh-dropdown__chevron" />,
  },
  {
    name: "chevron-end",
    source: "css",
    usedIn: "Breadcrumbs",
    mirrors: true,
    draw: <span className="msh-breadcrumbs__separator" />,
  },
];

// Example icons for this page only, to show how a consumer passes one.
const plus = "M12 5v14M5 12h14";
const arrow = "M5 12h14M13 6l6 6-6 6";
const search = "M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14zM20 20l-4-4";

const sizes = componentGroups.flatMap((name) =>
  group(name).filter((token) => token.path.includes("icon-size")),
);

function IconsPage({ locale }: { locale: unknown }) {
  const c = ft(locale).icons;
  return (
    <div className="sg-page">
      <p>{c.intro}</p>

      <section aria-labelledby="sg-built-in">
        <h2 id="sg-built-in">{c.builtIn}</h2>
        <ul className="sg-tiles">
          {glyphs.map((glyph) => (
            <li key={glyph.usedIn} className="sg-tile" data-glyph-source={glyph.source}>
              <span className="sg-glyph">{glyph.draw}</span>
              <code dir="ltr">{glyph.name}</code>
              <span className="sg-muted">
                {c.usedIn} <span dir="ltr">{glyph.usedIn}</span> · {c.drawn[glyph.source]}
              </span>
              {glyph.mirrors && <span className="sg-muted">{c.mirrors}</span>}
              <span className="sg-muted">{c.placeholder}</span>
            </li>
          ))}
        </ul>
        <p>{c.marks}</p>
      </section>

      <section aria-labelledby="sg-supply">
        <h2 id="sg-supply">{c.supply}</h2>
        <p>{c.supplyNote}</p>
        <div className="sg-row-of-buttons">
          {(["lg", "md", "sm"] as const).map((size) => (
            <Button key={size} size={size} startIcon={<Svg d={plus} />}>
              {c.add}
            </Button>
          ))}
          <Button variant="secondary-outline" endIcon={<Svg d={arrow} className="sg-flip" />}>
            {c.next}
          </Button>
          <Button variant="secondary-outline" icon={<Svg d={search} />} label={c.search} />
        </div>
        <TextInput label={c.search} type="search" startIcon={<Svg d={search} />} />
        <ul className="sg-list">
          {c.rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="sg-sizes">
        <h2 id="sg-sizes">{c.sizes}</h2>
        <ul className="sg-pairs">
          {sizes.map((token) => (
            <li key={token.cssVar} data-token={token.cssVar}>
              <code dir="ltr">{token.cssVar}</code>
              <span className="sg-muted" dir="ltr">
                {token.value} ({px(token.value)})
              </span>
            </li>
          ))}
        </ul>
      </section>
      <FigmaNote locale={locale} page="icons" />
    </div>
  );
}

export const Icons: StoryObj = { render: (_, { globals }) => <IconsPage locale={globals.locale} /> };
