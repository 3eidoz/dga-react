import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button, MashrabiyaProvider, Modal } from "../src/index.js";

afterEach(cleanup);

async function violations() {
  const result = await axe.run(document.body, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  return result.violations.map((v) => v.id);
}

function Confirm(props: Partial<React.ComponentProps<typeof Modal>>) {
  return (
    <Modal
      title="Delete the draft?"
      closeLabel="Close"
      trigger={<Button>Delete</Button>}
      tertiaryAction={<Button variant="transparent">Learn more</Button>}
      actions={(close) => (
        <>
          <Button variant="secondary-outline" onClick={close}>
            Cancel
          </Button>
          <Button destructive onClick={close}>
            Delete
          </Button>
        </>
      )}
      {...props}
    >
      The draft and its attachments are removed.
    </Modal>
  );
}

const opener = () => screen.getAllByRole("button", { name: "Delete" })[0]!;

describe("Modal", () => {
  it("opens from the trigger, is named by the title, and has no axe violations", async () => {
    render(<Confirm />);
    await userEvent.click(opener());
    const dialog = screen.getByRole("dialog", { name: "Delete the draft?" });
    expect(dialog.textContent).toContain("The draft and its attachments are removed.");
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(await violations()).toEqual([]);
  });

  it("closes from the close button, an action and Escape, and returns focus to the trigger", async () => {
    render(<Confirm />);
    await userEvent.click(opener());
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(opener()));

    await userEvent.click(opener());
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).toBeNull();

    await userEvent.click(opener());
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(opener()));
  });

  it("keeps focus inside while open", async () => {
    render(<Confirm />);
    await userEvent.click(opener());
    const dialog = screen.getByRole("dialog");
    for (let i = 0; i < 6; i++) {
      await userEvent.tab();
      expect(dialog.contains(document.activeElement)).toBe(true);
    }
  });

  it("supports alertdialog, centre alignment and a decorative icon", async () => {
    render(<Confirm role="alertdialog" align="center" icon={<svg data-testid="icon" />} />);
    await userEvent.click(opener());
    const dialog = screen.getByRole("alertdialog");
    expect(dialog.closest(".msh-modal")!.getAttribute("data-align")).toBe("center");
    expect(screen.getByTestId("icon").parentElement!.getAttribute("aria-hidden")).toBe("true");
  });

  it("can be controlled without a trigger", async () => {
    const onOpenChange = vi.fn();
    function Controlled() {
      const [open, setOpen] = useState(true);
      return (
        <Modal
          title="Session ending"
          closeLabel="Close"
          isOpen={open}
          onOpenChange={(v) => {
            onOpenChange(v);
            setOpen(v);
          }}
        >
          You will be signed out in two minutes.
        </Modal>
      );
    }
    render(<Controlled />);
    expect(screen.getByRole("dialog", { name: "Session ending" })).toBeTruthy();
    await userEvent.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("renders into the provider container", async () => {
    render(
      <MashrabiyaProvider locale="ar-SA">
        <Confirm />
      </MashrabiyaProvider>,
    );
    await userEvent.click(opener());
    expect(screen.getByRole("dialog").closest(".msh-overlay-root")!.getAttribute("dir")).toBe("rtl");
  });
});
