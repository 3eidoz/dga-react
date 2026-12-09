import {
  Button,
  Footer,
  FooterGroup,
  FooterLegal,
  FooterNav,
  Link,
  NavigationDrawer,
  NavigationDrawerLink,
  NavigationHeader,
  NavigationHeaderLink,
  Pagination,
  SecondNavigationHeader,
  SecondNavigationHeaderLink,
  SkipLink,
  TableOfContents,
} from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { t } from "./content";

const meta: Meta = {
  title: "Patterns/Page shell",
  parameters: {
    layout: "fullscreen",
    wide: true,
    docs: {
      description: {
        component:
          "Proves the landmark model of ADR 0009 on one page: a skip link, one `header` (banner), a main navigation and a secondary navigation, an in-page contents `nav`, a `main` that the page owns (the library never renders it), a pagination `nav`, and one `footer` (contentinfo) with its own `nav`. Every `nav` has a different label. The browser test runs axe's landmark rules on this page: one banner, one main, one contentinfo, unique labels, and no content outside a landmark.",
      },
    },
  },
};
export default meta;
type Story = StoryObj;

// Original placeholder logo and glyph. No DGA artwork is redistributed.
const Logo = ({ label }: { label: string }) => (
  <a href="#">
    <svg role="img" aria-label={label} width="125" height="42" viewBox="0 0 125 42">
      <rect width="125" height="42" rx="4" fill="#f3f4f6" />
      <rect x="12" y="13" width="16" height="16" rx="8" fill="#6c737f" />
      <rect x="36" y="17" width="72" height="8" rx="4" fill="#9da4ae" />
    </svg>
  </a>
);
const Dot = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" focusable="false">
    <circle cx="12" cy="12" r="5" />
  </svg>
);

export const Page: Story = {
  render: (_, { globals }) => {
    const locale: string = globals.locale;
    const skip = t(locale).skip;
    const head = t(locale).navHeader;
    const second = t(locale).secondNav;
    const toc = t(locale).toc;
    const page = t(locale).pagination;
    const drawer = t(locale).drawer;
    const foot = t(locale).footer;
    return (
      <>
        <SkipLink href="#main">{skip.link}</SkipLink>
        <NavigationHeader
          label={head.label}
          menuLabel={head.menu}
          logo={<Logo label={head.logo} />}
          actions={
            <NavigationDrawer
              label={drawer.label}
              navLabel={drawer.navLabel}
              closeLabel={drawer.close}
              header={<Logo label={drawer.logo} />}
              trigger={
                <Button variant="secondary-outline" size="md">
                  {drawer.open}
                </Button>
              }
            >
              {head.links.map((label, i) => (
                <NavigationDrawerLink key={label} href="#" current={i === 0}>
                  {label}
                </NavigationDrawerLink>
              ))}
            </NavigationDrawer>
          }
        >
          {head.links.map((label, i) => (
            <NavigationHeaderLink key={label} href="#" current={i === 0}>
              {label}
            </NavigationHeaderLink>
          ))}
        </NavigationHeader>
        <SecondNavigationHeader label={second.label}>
          {second.links.map((label) => (
            <SecondNavigationHeaderLink key={label} href="#" icon={<Dot />}>
              {label}
            </SecondNavigationHeaderLink>
          ))}
        </SecondNavigationHeader>
        <main id="main" tabIndex={-1} style={{ padding: "2rem", outline: "none" }}>
          <h1>{toc.title}</h1>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(14rem, 1fr))",
              gap: "2rem",
            }}
          >
            <TableOfContents
              items={toc.sections.map((s) => ({
                href: `#${s.id}`,
                label: s.label,
                level: s.level as 1 | 2 | 3,
              }))}
              label={toc.label}
              currentHref="#about"
            />
            <article style={{ gridColumn: "span 2", minInlineSize: 0 }}>
              {toc.sections.map((s) => {
                const H = s.level === 1 ? "h2" : s.level === 2 ? "h3" : "h4";
                return (
                  <section key={s.id}>
                    <H id={s.id} tabIndex={-1}>
                      {s.label}
                    </H>
                    <p>{toc.body}</p>
                  </section>
                );
              })}
            </article>
          </div>
          <Pagination
            page={2}
            totalPages={9}
            label={page.label}
            previousLabel={page.previous}
            nextLabel={page.next}
            pageLabel={page.page}
            getHref={(n) => `#page-${n}`}
          />
        </main>
        <Footer>
          <FooterNav label={foot.nav}>
            {foot.groups.map((g) => (
              <FooterGroup key={g.title} title={g.title}>
                {g.links.map((l) => (
                  <Link key={l} variant="neutral" size="sm" href="#">
                    {l}
                  </Link>
                ))}
              </FooterGroup>
            ))}
          </FooterNav>
          <FooterLegal caption={foot.caption} />
        </Footer>
      </>
    );
  },
};
