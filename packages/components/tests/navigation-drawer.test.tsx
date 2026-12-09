import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import {
  Button,
  MashrabiyaProvider,
  NavigationDrawer,
  NavigationDrawerDivider,
  NavigationDrawerGroup,
  NavigationDrawerLink,
  NavigationDrawerNav,
} from "../src/index.js";

afterEach(cleanup);

const items = (
  <>
    <NavigationDrawerLink href="/" current>
      Home
    </NavigationDrawerLink>
    <NavigationDrawerGroup label="Services" defaultExpanded>
      <NavigationDrawerLink href="/permits">Permits</NavigationDrawerLink>
      <NavigationDrawerLink href="/licences">Licences</NavigationDrawerLink>
    </NavigationDrawerGroup>
    <NavigationDrawerDivider />
    <NavigationDrawerLink href="/archive" disabled>
      Archive
    </NavigationDrawerLink>
    <NavigationDrawerLink href="/help" badge="3">
      Help
    </NavigationDrawerLink>
  </>
);

describe("NavigationDrawerNav", () => {
  it("renders a labelled navigation with the current page, a disclosure group and a disabled item", async () => {
    const { container } = render(
      <NavigationDrawerNav label="Site" header={<span>Logo</span>}>
        {items}
      </NavigationDrawerNav>,
    );
    expect(screen.getByRole("navigation", { name: "Site" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("aria-current")).toBe("page");
    expect(container.querySelector("details")?.hasAttribute("open")).toBe(true);
    expect(screen.getByText("Archive").closest("[aria-disabled]")?.tagName).toBe("SPAN");
    expect(screen.queryByRole("link", { name: "Archive" })).toBeNull();
    expect((await axe.run(container, { rules: { region: { enabled: false } } })).violations).toEqual([]);
  });

  it("renders on the server with the group expanded", () => {
    const html = renderToString(<NavigationDrawerNav label="Site">{items}</NavigationDrawerNav>);
    expect(html).toContain("<details");
    expect(html).toContain("Permits");
  });
});

describe("NavigationDrawer", () => {
  const drawer = (
    <MashrabiyaProvider locale="en">
      <NavigationDrawer
        label="Site menu"
        navLabel="Site"
        closeLabel="Close menu"
        trigger={
          <Button variant="primary" size="md">
            Open menu
          </Button>
        }
      >
        {items}
      </NavigationDrawer>
    </MashrabiyaProvider>
  );

  it("opens a named dialog holding the navigation, and the close button restores focus", async () => {
    const user = userEvent.setup();
    render(drawer);
    const trigger = screen.getByRole("button", { name: "Open menu" });
    await user.click(trigger);
    const dialog = await screen.findByRole("dialog", { name: "Site menu" });
    expect(dialog.querySelector("nav")?.getAttribute("aria-label")).toBe("Site");
    await user.click(screen.getByRole("button", { name: "Close menu" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });

  it("closes on Escape and is accessible while open", async () => {
    const user = userEvent.setup();
    render(drawer);
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    const dialog = await screen.findByRole("dialog");
    expect((await axe.run(dialog, { rules: { region: { enabled: false } } })).violations).toEqual([]);
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});
