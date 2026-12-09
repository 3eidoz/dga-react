import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Button,
  MashrabiyaProvider,
  SlideoutMenu,
  SlideoutMenuGroup,
  SlideoutMenuItem,
} from "../src/index.js";

afterEach(cleanup);

function Sample({ onSort = () => {} }: { onSort?: () => void }) {
  return (
    <MashrabiyaProvider locale="en">
      <SlideoutMenu
        title="Display options"
        description="Applies to this page"
        icon={<svg />}
        closeLabel="Close panel"
        trigger={
          <Button variant="primary" size="md">
            Open options
          </Button>
        }
        actions={(close) => (
          <>
            <Button variant="secondary-outline" size="md" onClick={close}>
              Cancel
            </Button>
            <Button variant="primary" size="md" onClick={close}>
              Apply
            </Button>
          </>
        )}
      >
        {(close) => (
          <>
            <SlideoutMenuGroup label="Sort">
              <SlideoutMenuItem
                icon={<svg />}
                trail="A to Z"
                onClick={() => {
                  onSort();
                  close();
                }}
              >
                Name
              </SlideoutMenuItem>
              <SlideoutMenuItem onClick={() => {}} disabled>
                Date
              </SlideoutMenuItem>
            </SlideoutMenuGroup>
            <SlideoutMenuGroup label="Go to">
              <SlideoutMenuItem href="/help">Help</SlideoutMenuItem>
            </SlideoutMenuGroup>
          </>
        )}
      </SlideoutMenu>
    </MashrabiyaProvider>
  );
}

describe("SlideoutMenu", () => {
  it("opens a dialog named by its title, with labelled groups of buttons and links", async () => {
    const user = userEvent.setup();
    render(<Sample />);
    await user.click(screen.getByRole("button", { name: "Open options" }));
    const dialog = await screen.findByRole("dialog", { name: "Display options" });
    expect(within(dialog).getByRole("group", { name: "Sort" })).toBeTruthy();
    expect(within(dialog).getByRole("group", { name: "Go to" })).toBeTruthy();
    expect(within(dialog).getByRole("button", { name: /Name/ })).toBeTruthy();
    expect((within(dialog).getByRole("button", { name: "Date" }) as HTMLButtonElement).disabled).toBe(true);
    expect(within(dialog).getByRole("link", { name: "Help" }).getAttribute("href")).toBe("/help");
    expect((await axe.run(dialog, { rules: { region: { enabled: false } } })).violations).toEqual([]);
  });

  it("an item can close the panel through the render function, and focus returns to the trigger", async () => {
    const user = userEvent.setup();
    const onSort = vi.fn();
    render(<Sample onSort={onSort} />);
    const trigger = screen.getByRole("button", { name: "Open options" });
    await user.click(trigger);
    await user.click(await screen.findByRole("button", { name: /Name/ }));
    expect(onSort).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });

  it("closes on Escape and with the close button", async () => {
    const user = userEvent.setup();
    render(<Sample />);
    await user.click(screen.getByRole("button", { name: "Open options" }));
    await screen.findByRole("dialog");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await user.click(screen.getByRole("button", { name: "Open options" }));
    await user.click(await screen.findByRole("button", { name: "Close panel" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});
