import { TableOfContents, TableOfContentsSpy, type TableOfContentsItem } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { t } from "./content";

const meta: Meta<typeof TableOfContents> = {
  title: "Components/TableOfContents",
  component: TableOfContents,
  parameters: {
    wide: true,
    docs: {
      description: {
        component:
          'Maps to the Figma "Table of Contents" (TOC heading, items at levels 1 to 3 with guide lines, selected bar). A `nav` landmark of plain in-page links; the current section has `aria-current="location"`. `TableOfContents` is server-safe and takes `currentHref`; `TableOfContentsSpy` is a small client island that follows the scroll position. Known deviations: the RTL variants use 8px inline padding against 16px in LTR, so 16px is used in both; the guide line sits in the middle of its 16px column (its position inside the column was not read).',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof TableOfContents>;

const items = (locale: string): TableOfContentsItem[] =>
  t(locale).toc.sections.map((s) => ({ href: `#${s.id}`, label: s.label, level: s.level as 1 | 2 | 3 }));

export const Static: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale).toc;
    return (
      <TableOfContents items={items(globals.locale)} label={c.label} title={c.title} currentHref="#who" />
    );
  },
};

export const FollowsScroll: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale).toc;
    return (
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 16rem) minmax(0, 1fr)", gap: "2rem" }}>
        <div style={{ position: "sticky", insetBlockStart: "1rem", alignSelf: "start" }}>
          <TableOfContentsSpy items={items(globals.locale)} label={c.label} title={c.title} offset={16} />
        </div>
        <article>
          {c.sections.map((s) => {
            const H = s.level === 1 ? "h2" : s.level === 2 ? "h3" : "h4";
            return (
              <section key={s.id} style={{ minBlockSize: "70vh" }}>
                <H id={s.id} tabIndex={-1}>
                  {s.label}
                </H>
                <p>{c.body}</p>
              </section>
            );
          })}
        </article>
      </div>
    );
  },
};
