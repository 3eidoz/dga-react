import { ft } from "./content";

type Page = "color" | "typography" | "spacing" | "elevation" | "icons";

/** What a reading of the Figma Foundations file found for this page. The reading is recorded in
 * docs/compliance/figma-foundations-reading.md; update both when the Figma export changes. */
export function FigmaNote({ locale, page }: { locale: unknown; page: Page }) {
  const c = ft(locale).figma;
  return (
    <section aria-labelledby={`sg-figma-${page}`} data-figma-note>
      <h2 id={`sg-figma-${page}`}>{c.title}</h2>
      <ul className="sg-list">
        {c[page].map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <p className="sg-muted">{c.source}</p>
    </section>
  );
}
