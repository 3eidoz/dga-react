import { cleanup, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import {
  NavigationHeader,
  NavigationHeaderLink,
  SecondNavigationHeader,
  SecondNavigationHeaderLink,
} from "../src/index.js";

afterEach(cleanup);

function Sample({ tone }: { tone?: "gray" | "primary" }) {
  return (
    <SecondNavigationHeader
      label="Secondary"
      tone={tone}
      actions={
        <button type="button" aria-label="Search">
          S
        </button>
      }
    >
      <SecondNavigationHeaderLink href="/weather" current icon={<svg />}>
        Weather
      </SecondNavigationHeaderLink>
      <SecondNavigationHeaderLink href="/alerts">Alerts</SecondNavigationHeaderLink>
    </SecondNavigationHeader>
  );
}

describe("SecondNavigationHeader", () => {
  it.each(["gray", "primary"] as const)(
    "renders a labelled navigation, not a second banner (%s)",
    async (tone) => {
      const { container } = render(<Sample tone={tone} />);
      expect(screen.getByRole("navigation", { name: "Secondary" })).toBeTruthy();
      expect(screen.queryByRole("banner")).toBeNull();
      expect(screen.getByRole("link", { name: "Weather" }).getAttribute("aria-current")).toBe("page");
      expect(container.querySelector(".msh-second-nav")?.getAttribute("data-tone")).toBe(tone);
      expect((await axe.run(container)).violations).toEqual([]);
    },
  );

  it("keeps landmark labels unique next to the main header and renders on the server", async () => {
    const page = (
      <>
        <NavigationHeader label="Main" menuLabel="Menu" logo={<a href="/">Home</a>}>
          <NavigationHeaderLink href="/">Home</NavigationHeaderLink>
        </NavigationHeader>
        <Sample />
      </>
    );
    const { container } = render(page);
    expect(screen.getAllByRole("navigation").map((n) => n.getAttribute("aria-label"))).toEqual([
      "Main",
      "Secondary",
    ]);
    expect((await axe.run(container, { rules: { region: { enabled: false } } })).violations).toEqual([]);
    expect(renderToString(page)).toContain("msh-second-nav");
  });
});
