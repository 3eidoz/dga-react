import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { DropdownInput, DropdownItem, MashrabiyaProvider } from "../src/index.js";

afterEach(cleanup);

function City() {
  return (
    <DropdownInput label="المدينة" placeholder="اختر">
      <DropdownItem id="ruh">الرياض</DropdownItem>
    </DropdownInput>
  );
}

async function open() {
  await userEvent.click(screen.getByRole("button", { name: /المدينة/ }));
  return screen.getByRole("listbox").closest(".msh-popover")!;
}

describe("MashrabiyaProvider", () => {
  it("renders overlays into its container, which carries lang, dir and the theme class", async () => {
    const { container } = render(
      <div className="brand">
        <MashrabiyaProvider locale="ar-SA" overlayClassName="theme-dark">
          <City />
        </MashrabiyaProvider>
      </div>,
    );
    const popover = await open();
    const root = popover.closest(".msh-overlay-root")!;
    expect(root).not.toBeNull();
    expect(root.classList.contains("theme-dark")).toBe(true);
    expect(root.getAttribute("lang")).toBe("ar-SA");
    expect(root.getAttribute("dir")).toBe("rtl");
    // Inside the themed subtree, so variables set on `.brand` reach the popover.
    expect(container.querySelector(".brand")!.contains(popover)).toBe(true);
  });

  it("lets an explicit direction win over the locale", () => {
    render(
      <MashrabiyaProvider locale="en-US" direction="rtl">
        <City />
      </MashrabiyaProvider>,
    );
    expect(document.querySelector(".msh-overlay-root")!.getAttribute("dir")).toBe("rtl");
  });

  it("is optional: without it the popover renders at the end of the body", async () => {
    render(<City />);
    const popover = await open();
    expect(popover.classList.contains("msh-dropdown__popover")).toBe(true);
    expect(document.querySelector(".msh-overlay-root")).toBeNull();
  });
});
