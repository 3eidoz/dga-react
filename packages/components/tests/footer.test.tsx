import { cleanup, render, screen, within } from "@testing-library/react";
import axe from "axe-core";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { Button, Footer, FooterGroup, FooterLegal, FooterNav, Link } from "../src/index.js";

afterEach(cleanup);

function Sample({ tone }: { tone?: "default" | "dark" }) {
  const variant = tone === "dark" ? "on-color" : "neutral";
  return (
    <Footer tone={tone}>
      <FooterNav label="Site links">
        <FooterGroup title="Services">
          <Link variant={variant} size="sm" href="/permits">
            Permits
          </Link>
          <Link variant={variant} size="sm" href="/licences">
            Licences
          </Link>
        </FooterGroup>
        <FooterGroup title="Follow us" layout="inline" headingLevel={3}>
          <Button
            variant="secondary-outline"
            size="md"
            icon={<svg />}
            label="Example network"
            onColor={tone === "dark"}
          />
        </FooterGroup>
      </FooterNav>
      <FooterLegal
        caption="© 2026 Example Agency"
        links={
          <Link variant={variant} size="sm" href="/privacy">
            Privacy
          </Link>
        }
        logos={<img src="data:," alt="Example Agency" width={125} height={42} />}
      />
    </Footer>
  );
}

describe("Footer", () => {
  it("is a contentinfo landmark with a named navigation, headed groups and lists", async () => {
    const { container } = render(<Sample />);
    expect(screen.getByRole("contentinfo").getAttribute("data-tone")).toBe("default");
    const nav = screen.getByRole("navigation", { name: "Site links" });
    expect(within(nav).getByRole("heading", { level: 2, name: "Services" })).toBeTruthy();
    expect(within(nav).getByRole("heading", { level: 3, name: "Follow us" })).toBeTruthy();
    expect(within(nav).getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByText("© 2026 Example Agency").tagName).toBe("P");
    const result = await axe.run(container, { rules: { region: { enabled: false } } });
    expect(result.violations.map((v) => v.id)).toEqual([]);
  });

  it("marks the dark tone and renders on the server", () => {
    const html = renderToString(<Sample tone="dark" />);
    expect(html).toContain('data-tone="dark"');
    expect(html).toContain("<footer");
  });
});
