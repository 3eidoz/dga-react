import { BreadcrumbItem, Breadcrumbs } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { t } from "./content";

const meta: Meta<typeof Breadcrumbs> = {
  title: "Components/Breadcrumbs",
  component: Breadcrumbs,
  parameters: {
    docs: {
      description: {
        component:
          'Maps to the Figma "Breadcrumb" (roots, middle items, current page, overflow). Renders `nav > ol > li` with `aria-current="page"` on the last item, as the DGA page asks, and the links use `Link` so URLs go through `safeUrl`. Known deviations: the current page uses the secondary text colour, because the Figma disabled colour measures about 2.6:1; folding reveals the whole trail in place (the DGA page) where Figma shows a menu of the folded items, since there is no Menu component yet; the compact mobile form (a back link only) is not built; hover and pressed use the existing Link colours, not Figma\'s lighter ones.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Breadcrumbs>;

const stack = { display: "grid", gap: "1.5rem", maxInlineSize: "40rem" } as const;

export const Trails: Story = {
  render: (_, { globals }) => {
    const { label, trail, long } = t(globals.locale).breadcrumbs;
    const build = (items: string[]) =>
      items.map((name, i) =>
        i === items.length - 1 ? (
          <BreadcrumbItem key={i}>{name}</BreadcrumbItem>
        ) : (
          <BreadcrumbItem key={i} href={`/${i}`}>
            {name}
          </BreadcrumbItem>
        ),
      );
    return (
      <div style={stack}>
        <Breadcrumbs label={label}>{build(trail.slice(0, 2))}</Breadcrumbs>
        <Breadcrumbs label={label}>{build(trail.slice(0, 4))}</Breadcrumbs>
        <Breadcrumbs label={label}>{build([...trail.slice(0, 3), long])}</Breadcrumbs>
      </div>
    );
  },
};

export const Collapsed: Story = {
  render: (_, { globals }) => {
    const { label, expand, trail } = t(globals.locale).breadcrumbs;
    return (
      <div style={stack}>
        <Breadcrumbs label={label} expandLabel={expand}>
          {trail.map((name, i) =>
            i === trail.length - 1 ? (
              <BreadcrumbItem key={i}>{name}</BreadcrumbItem>
            ) : (
              <BreadcrumbItem key={i} href={`/${i}`}>
                {name}
              </BreadcrumbItem>
            ),
          )}
        </Breadcrumbs>
      </div>
    );
  },
};
