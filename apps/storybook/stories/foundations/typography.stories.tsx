import type { Meta, StoryObj } from "@storybook/react-vite";
import type { CSSProperties } from "react";
import { ft } from "./content";
import { group, px } from "./data";
import { FigmaNote } from "./figma-note";
import "./foundations.css";

const meta: Meta = {
  title: "Foundations/Typography",
  tags: ["!autodocs"],
  parameters: { wide: true },
};
export default meta;

const font = group("font");
const family = font.find((token) => token.path[1] === "family")!;
const weights = font.filter((token) => token.path[1] === "weight");
const sizes = font.filter((token) => token.path[1] === "size");
const lineHeight = (size: string) =>
  font.find((token) => token.path[1] === "line-height" && token.path[2] === size);

function TypographyPage({ locale }: { locale: unknown }) {
  const c = ft(locale).typography;
  return (
    <div className="sg-page">
      <p>{c.intro}</p>

      <section aria-labelledby="sg-family">
        <h2 id="sg-family">{c.family}</h2>
        <code dir="ltr">{family.cssVar}</code>
        <code dir="ltr">{family.value}</code>
      </section>

      <section aria-labelledby="sg-weights">
        <h2 id="sg-weights">{c.weights}</h2>
        {weights.map((token) => (
          <div key={token.cssVar} className="sg-type" data-token={token.cssVar}>
            <p
              className="sg-type__sample"
              style={{ fontWeight: `var(${token.cssVar})`, fontSize: "var(--msh-font-size-lg)" }}
            >
              <span lang="ar" dir="rtl">
                {c.sample}
              </span>{" "}
              ·{" "}
              <span lang="en" dir="ltr">
                {c.sampleEn}
              </span>
            </p>
            <span className="sg-muted" dir="ltr">
              <code>{token.cssVar}</code> {token.value}
            </span>
          </div>
        ))}
      </section>

      <section aria-labelledby="sg-sizes">
        <h2 id="sg-sizes">{c.sizes}</h2>
        {sizes.map((token) => {
          const size = token.path[2]!;
          const line = lineHeight(size);
          const style = {
            fontSize: `var(${token.cssVar})`,
            lineHeight: line && `var(${line.cssVar})`,
          } as CSSProperties;
          return (
            <div key={token.cssVar} className="sg-type" data-token={token.cssVar}>
              <p className="sg-type__sample" style={style}>
                <span lang="ar" dir="rtl">
                  {c.sample}
                </span>{" "}
                ·{" "}
                <span lang="en" dir="ltr">
                  {c.sampleEn}
                </span>
              </p>
              <span className="sg-muted" dir="ltr">
                <code>{token.cssVar}</code> {token.value} ({px(token.value)})
                {line && (
                  <>
                    {" · "}
                    {c.lineHeight} <code>{line.cssVar}</code> {px(line.value)}
                  </>
                )}
              </span>
            </div>
          );
        })}
      </section>
      <FigmaNote locale={locale} page="typography" />
    </div>
  );
}

export const Typography: StoryObj = {
  render: (_, { globals }) => <TypographyPage locale={globals.locale} />,
};
