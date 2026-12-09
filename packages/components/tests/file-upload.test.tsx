import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FileUpload, type FileUploadItem } from "../src/index.js";

afterEach(cleanup);

async function violations(node: Element) {
  const result = await axe.run(node, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  return result.violations.map((v) => v.id);
}

const file = (name: string, size = 10, type = "application/pdf") =>
  new File([new Uint8Array(size)], name, { type });

function setup(props: Partial<React.ComponentProps<typeof FileUpload>> = {}) {
  const onFilesAdded = vi.fn();
  const onFilesRejected = vi.fn();
  const onRemove = vi.fn();
  const view = render(
    <FileUpload
      label="الهوية"
      description="PDF"
      buttonLabel="اختيار"
      removeLabel={(n) => `حذف ${n}`}
      files={[]}
      onFilesAdded={onFilesAdded}
      onFilesRejected={onFilesRejected}
      onRemove={onRemove}
      {...props}
    />,
  );
  const input = view.container.querySelector("input[type=file]") as HTMLInputElement;
  return { ...view, input, onFilesAdded, onFilesRejected, onRemove };
}

const items: FileUploadItem[] = [
  { id: "a", name: "a.pdf", status: "uploaded", statusLabel: "تم" },
  { id: "b", name: "b.pdf", status: "loading", statusLabel: "جارٍ", progress: 30, progressText: "٣٠٪" },
  { id: "c", name: "c.pdf", status: "error", statusLabel: "فشل", errorMessage: "تعذّر الرفع" },
];

describe("FileUpload", () => {
  it("is a named group with a button that opens the native input", () => {
    const { input } = setup();
    expect(screen.getByRole("group", { name: "الهوية" })).toBeTruthy();
    const click = vi.spyOn(input, "click");
    fireEvent.click(screen.getByRole("button", { name: "اختيار" }));
    expect(click).toHaveBeenCalled();
    expect(input.getAttribute("type")).toBe("file");
    expect(input.getAttribute("aria-hidden")).toBe("true");
    expect(input.tabIndex).toBe(-1);
  });

  it("passes chosen files on and clears the input so the same file can come back", () => {
    const { input, onFilesAdded } = setup();
    const f = file("a.pdf");
    fireEvent.change(input, { target: { files: [f] } });
    expect(onFilesAdded).toHaveBeenCalledWith([f]);
    expect(input.value).toBe("");
  });

  it("rejects by type, size and count without adding them", () => {
    const { input, onFilesAdded, onFilesRejected } = setup({
      multiple: true,
      accept: ".pdf,image/*",
      maxSize: 100,
      maxFiles: 2,
      files: [items[0]!],
    });
    const ok = file("ok.pdf");
    const wrongType = file("x.exe", 10, "application/x-msdownload");
    const big = file("big.pdf", 500);
    const image = file("p.png", 10, "image/png");
    fireEvent.change(input, { target: { files: [ok, wrongType, big, image] } });
    expect(onFilesAdded).toHaveBeenCalledWith([ok]);
    expect(onFilesRejected.mock.calls[0]?.[0].map((r: { reason: string }) => r.reason)).toEqual([
      "type",
      "size",
      "count",
    ]);
  });

  it("accepts dropped files in multiple mode and marks the zone while dragging", () => {
    const { container, onFilesAdded } = setup({ multiple: true, dropLabel: "اسحب" });
    const zone = container.querySelector(".msh-upload__zone") as HTMLElement;
    const root = container.querySelector(".msh-upload") as HTMLElement;
    fireEvent.dragEnter(zone);
    expect(root.hasAttribute("data-dragging")).toBe(true);
    const f = file("d.pdf");
    fireEvent.drop(zone, { dataTransfer: { files: [f] } });
    expect(root.hasAttribute("data-dragging")).toBe(false);
    expect(onFilesAdded).toHaveBeenCalledWith([f]);
  });

  it("ignores drops and disables the button when disabled", () => {
    const { container, onFilesAdded } = setup({ multiple: true, disabled: true });
    fireEvent.drop(container.querySelector(".msh-upload__zone") as HTMLElement, {
      dataTransfer: { files: [file("d.pdf")] },
    });
    expect(onFilesAdded).not.toHaveBeenCalled();
    expect((screen.getByRole("button", { name: "اختيار" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("shows the file list with status words, a progress bar and a linked error", () => {
    const { container } = setup({ multiple: true, files: items });
    const rows = screen.getAllByRole("listitem");
    expect(rows).toHaveLength(3);
    expect(rows[0]?.textContent).toContain("تم");
    expect(screen.getByRole("progressbar", { name: "b.pdf" }).getAttribute("aria-valuenow")).toBe("30");
    const error = screen.getByText("تعذّر الرفع");
    expect(rows[2]?.getAttribute("aria-describedby")).toBe(error.id);
    expect(container.querySelectorAll("bdi")).toHaveLength(3);
  });

  it("calls onRemove with the id from a labelled button", () => {
    const { onRemove } = setup({ multiple: true, files: items });
    fireEvent.click(screen.getByRole("button", { name: "حذف a.pdf" }));
    expect(onRemove).toHaveBeenCalledWith("a");
  });

  it("replaces the button with the file in single mode and keeps a polite status region", () => {
    setup({ files: [items[0]!], statusMessage: "تمت الإضافة" });
    expect(screen.queryByRole("button", { name: "اختيار" })).toBeNull();
    const status = screen.getByRole("status");
    expect(status.getAttribute("aria-live")).toBe("polite");
    expect(status.textContent).toBe("تمت الإضافة");
  });

  it("renders file names as text, not markup", () => {
    setup({
      multiple: true,
      files: [{ id: "x", name: "<img src=x onerror=alert(1)>.pdf", status: "uploaded", statusLabel: "ok" }],
    });
    expect(document.querySelector("img")).toBeNull();
    expect(screen.getByText("<img src=x onerror=alert(1)>.pdf")).toBeTruthy();
  });

  it("has no axe violations in single and multiple layouts", async () => {
    const { container } = setup({ multiple: true, dropLabel: "اسحب", files: items });
    expect(await violations(container)).toEqual([]);
    cleanup();
    const single = setup({ files: [] });
    expect(await violations(single.container)).toEqual([]);
  });
});
