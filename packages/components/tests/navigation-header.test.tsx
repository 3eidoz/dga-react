import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { NavigationHeader, NavigationHeaderLink } from "../src/index.js";

afterEach(cleanup);

function Sample() {
  return (
    <NavigationHeader
      label="Main"
      menuLabel="Menu"
      logo={<a href="/">Example service home</a>}
      actions={<button type="button">Sign in</button>}
    >
      <NavigationHeaderLink href="/" current>
        Home
      </NavigationHeaderLink>
      <NavigationHeaderLink href="/services">Services</NavigationHeaderLink>
      <NavigationHeaderLink href="javascript:alert(1)">Unsafe</NavigationHeaderLink>
    </NavigationHeader>
  );
}

describe("NavigationHeader", () => {
  it("renders a banner with a labelled navigation landmark and marks the current page", async () => {
    const { container } = render(<Sample />);
    expect(screen.getByRole("banner")).toBeTruthy();
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(nav.querySelectorAll("li")).toHaveLength(3);
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: "Services" }).hasAttribute("aria-current")).toBe(false);
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("neutralizes unsafe link URLs", () => {
    render(<Sample />);
    expect(screen.getByText("Unsafe").closest("a")?.getAttribute("href") ?? "").not.toMatch(/javascript/i);
  });

  it("renders the menu button hidden on the server, so links stay reachable without JavaScript", () => {
    const html = renderToString(<Sample />);
    expect(html).toMatch(/<button[^>]*class="msh-nav-header__toggle"[^>]*hidden/);
    expect(html).toContain('aria-label="Main"');
  });

  it("toggles the links as a disclosure, and Escape closes it and returns focus", async () => {
    const user = userEvent.setup();
    render(<Sample />);
    const toggle = screen.getByRole("button", { name: "Menu" });
    expect(toggle.hidden).toBe(false);
    expect(toggle.getAttribute("aria-controls")).toBe(screen.getByRole("navigation").id);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    await user.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    screen.getByRole("link", { name: "Services" }).focus();
    await user.keyboard("{Escape}");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(toggle);
  });
});
