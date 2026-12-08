import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MashrabiyaProvider, Tab, TabList, TabPanel, Tabs } from "../src/index.js";

afterEach(cleanup);

function Sample(props: Partial<React.ComponentProps<typeof Tabs>>) {
  return (
    <Tabs {...props}>
      <TabList aria-label="Request">
        <Tab id="details" icon={<svg data-testid="icon" />}>
          Details
        </Tab>
        <Tab id="files" isDisabled>
          Files
        </Tab>
        <Tab id="history">History</Tab>
      </TabList>
      <TabPanel id="details">Details panel</TabPanel>
      <TabPanel id="files">Files panel</TabPanel>
      <TabPanel id="history">History panel</TabPanel>
    </Tabs>
  );
}

describe("Tabs", () => {
  it("wires tabs to panels, hides the icon, and has no axe violations", async () => {
    const { container } = render(<Sample />);
    const tab = screen.getByRole("tab", { name: "Details" });
    expect(tab.getAttribute("aria-selected")).toBe("true");
    const panel = screen.getByRole("tabpanel", { name: "Details" });
    expect(tab.getAttribute("aria-controls")).toBe(panel.id);
    expect(screen.getByTestId("icon").parentElement!.getAttribute("aria-hidden")).toBe("true");
    expect(screen.getByRole("tablist", { name: "Request" }).getAttribute("aria-orientation")).toBe(
      "horizontal",
    );
    const result = await axe.run(container, { rules: { region: { enabled: false } } });
    expect(result.violations.map((v) => v.id)).toEqual([]);
  });

  it("selects with arrow keys, skips disabled tabs, and is a single tab stop", async () => {
    const onSelectionChange = vi.fn();
    render(<Sample onSelectionChange={onSelectionChange} />);
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: "Details" }));
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: "History" }));
    expect(onSelectionChange).toHaveBeenLastCalledWith("history");
    expect(screen.getByRole("tabpanel").textContent).toBe("History panel");
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("tabpanel"));
  });

  it("reverses arrows in RTL", async () => {
    render(
      <MashrabiyaProvider locale="ar-SA">
        <Sample />
      </MashrabiyaProvider>,
    );
    await userEvent.tab();
    await userEvent.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: "History" }));
  });

  it("manual activation waits for Enter; vertical uses up and down", async () => {
    render(<Sample keyboardActivation="manual" orientation="vertical" />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("tab", { name: "History" }).getAttribute("aria-selected")).toBe("false");
    await userEvent.keyboard("{Enter}");
    expect(screen.getByRole("tab", { name: "History" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tablist").getAttribute("aria-orientation")).toBe("vertical");
  });

  it("renders the selected panel on the server", () => {
    const html = renderToString(<Sample defaultSelectedKey="history" />);
    expect(html).toContain("History panel");
    expect(html).not.toContain("Details panel");
  });
});
