import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { renderToString } from "react-dom/server";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Notification, type NotificationTone } from "../src/index.js";

afterEach(cleanup);

async function violations(node: Element) {
  const result = await axe.run(node, { rules: { region: { enabled: false } } });
  return result.violations.map((v) => v.id);
}

const tones: NotificationTone[] = ["info", "success", "warning", "danger", "neutral"];

describe("Notification", () => {
  it("renders every tone with the lead and message, no live role, and no axe violations", async () => {
    const { container } = render(
      <div>
        {tones.map((tone) => (
          <Notification key={tone} tone={tone} lead="Important:" toneLabel={tone}>
            Maintenance on Friday.
          </Notification>
        ))}
      </div>,
    );
    expect(container.querySelectorAll(".msh-notification")).toHaveLength(5);
    expect(container.querySelector("[role]")).toBeNull();
    expect(container.querySelector("[data-tone=danger]")).not.toBeNull();
    expect(screen.getAllByText("Important:")).toHaveLength(5);
    expect(await violations(container)).toEqual([]);
  });

  it("uses a live role only when asked", () => {
    const { rerender } = render(<Notification live="assertive">Saved.</Notification>);
    expect(screen.getByRole("alert").textContent).toContain("Saved.");
    rerender(<Notification live="polite">Saved.</Notification>);
    expect(screen.getByRole("status").textContent).toContain("Saved.");
  });

  it("names the icon for assistive technology only when toneLabel is given", () => {
    const { container, rerender } = render(<Notification tone="danger">Failed.</Notification>);
    expect(container.querySelector(".msh-visually-hidden")).toBeNull();
    rerender(
      <Notification tone="danger" toneLabel="Error">
        Failed.
      </Notification>,
    );
    expect(container.querySelector(".msh-visually-hidden")?.textContent).toBe("Error");
  });

  it("is a dismiss button only with onDismiss, named by dismissLabel, and calls the handler", async () => {
    const onDismiss = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(<Notification>Hello.</Notification>);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(
      <Notification dismissLabel="Dismiss" onDismiss={onDismiss}>
        Hello.
      </Notification>,
    );
    await user.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("keeps focus on a neighbour when the focused close button is removed", async () => {
    const user = userEvent.setup();
    function Demo() {
      const [open, setOpen] = useState(true);
      return (
        <div>
          <button type="button">before</button>
          {open && (
            <Notification dismissLabel="Dismiss" onDismiss={() => setOpen(false)}>
              Hello.
            </Notification>
          )}
          <button type="button">after</button>
        </div>
      );
    }
    render(<Demo />);
    await user.tab();
    await user.tab();
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Dismiss");
    await user.keyboard("{Enter}");
    await vi.waitFor(() => expect(document.activeElement?.textContent).toBe("after"));
  });

  it("renders on the server", () => {
    const html = renderToString(
      <Notification tone="success" lead="Done:">
        Saved.
      </Notification>,
    );
    expect(html).toContain("msh-notification");
    expect(html).toContain('data-tone="success"');
  });
});
