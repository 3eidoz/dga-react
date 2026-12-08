import { Link, Tag, type TagTone } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ft } from "./content";
import { families, familyOf, rows, storyHref, storyOf } from "./data";
import "./foundations.css";

const meta: Meta = {
  title: "Foundations/Overview",
  tags: ["!autodocs"],
  parameters: { wide: true },
};
export default meta;

const statuses = ["Partially aligned", "Not started", "Blocked"] as const;
const tone: Record<string, TagTone> = {
  "Partially aligned": "info",
  "Not started": "neutral",
  Blocked: "danger",
};
const pages = [
  ["color", "foundations-color-system"],
  ["typography", "foundations-typography"],
  ["spacing", "foundations-spacing-and-radius"],
  ["elevation", "foundations-elevation"],
  ["icons", "foundations-icons"],
] as const;

function OverviewPage({ locale }: { locale: unknown }) {
  const c = ft(locale);
  return (
    <div className="sg-page">
      <section>
        <p>{c.overview.intro}</p>
        <ul className="sg-counts" aria-label={c.overview.statuses}>
          {statuses.map((status) => (
            <li key={status} data-status={status}>
              <Tag tone={tone[status]}>{c.status[status]}</Tag>{" "}
              <strong data-count>{rows.filter((row) => row.status === status).length}</strong>
            </li>
          ))}
          <li className="sg-muted">
            {c.overview.total}: <span data-total>{rows.length}</span>
          </li>
        </ul>
      </section>

      <section>
        <h2>{c.overview.foundations}</h2>
        <ul className="sg-nav">
          {pages.map(([key, id]) => (
            <li key={key}>
              <Link href={`/?path=/story/${id}--${id.replace("foundations-", "")}`} target="_top">
                {c.pages[key]}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {families.map((family) => {
        const members = rows.filter((row) => familyOf(row) === family);
        return (
          <section key={family} aria-labelledby={`sg-family-${family}`}>
            <h2 id={`sg-family-${family}`}>
              {c.families[family]} <span className="sg-muted">({members.length})</span>
            </h2>
            <ul className="sg-rows">
              {members.map((row) => {
                const story = storyOf[row.id];
                return (
                  <li key={row.id} className="sg-row" data-row={row.id}>
                    <span className="sg-row__name" lang="en" dir="ltr">
                      {story ? (
                        <Link href={storyHref(story)} target="_top" standalone>
                          {row.name}
                        </Link>
                      ) : (
                        row.name
                      )}
                    </span>
                    <code className="sg-muted" dir="ltr">
                      {row.id}
                    </code>
                    <Tag tone={tone[row.status] ?? "neutral"} size="sm">
                      {c.status[row.status] ?? row.status}
                    </Tag>
                    {row.officialRef ? (
                      <Link href={row.officialRef} target="_blank" rel="noopener" size="sm">
                        {c.overview.reference}
                        <span className="msh-visually-hidden"> {row.name}</span>
                      </Link>
                    ) : (
                      <span className="sg-muted">{c.overview.noReference}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      <p className="sg-muted">{c.overview.namesNote}</p>
    </div>
  );
}

export const Overview: StoryObj = { render: (_, { globals }) => <OverviewPage locale={globals.locale} /> };
