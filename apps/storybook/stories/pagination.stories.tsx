import { Pagination } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { t } from "./content";

const meta: Meta<typeof Pagination> = {
  title: "Components/Pagination",
  component: Pagination,
  parameters: {
    docs: {
      description: {
        component:
          'Maps to the Figma "Pagination" (Large, Medium, Small; current page bar; previous and next as Subtle icon-only buttons). A `nav` landmark: give it a `label`. Link mode (`getHref`) works without JavaScript and in server components; button mode (`onPageChange`) is for client state. At either end, previous or next is a disabled button. Known deviations: the Figma overflow item opens a list of hidden pages; here the ellipsis is decorative and hidden from assistive technology, because the first, last and neighbouring pages stay reachable; numerals follow `formatPage`.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Pagination>;

const stack = { display: "grid", gap: "1.5rem" } as const;

export const Sizes: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale).pagination;
    const arabic = globals.locale?.startsWith("ar");
    const format = (n: number) => n.toLocaleString(arabic ? "ar-SA" : "en");
    return (
      <div style={stack}>
        {(["lg", "md", "sm"] as const).map((size) => (
          <Pagination
            key={size}
            size={size}
            page={5}
            totalPages={12}
            label={`${c.label} (${size})`}
            previousLabel={c.previous}
            nextLabel={c.next}
            pageLabel={c.page}
            formatPage={format}
            getHref={(p) => `?page=${p}`}
          />
        ))}
      </div>
    );
  },
};

export const ClientState: Story = {
  render: function Render(_, { globals }) {
    const c = t(globals.locale).pagination;
    const [page, setPage] = useState(1);
    return (
      <Pagination
        page={page}
        totalPages={6}
        label={c.label}
        previousLabel={c.previous}
        nextLabel={c.next}
        pageLabel={c.page}
        onPageChange={setPage}
      />
    );
  },
};
