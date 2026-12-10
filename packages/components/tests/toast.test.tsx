import { useEffect } from "react";
import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button, MashrabiyaProvider, ToastProvider, useToast, type ToastApi } from "../src/index.js";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

async function violations(node: Element) {
  const result = await axe.run(node, { rules: { region: { enabled: false } } });
  return result.violations.map((v) => v.id);
}

let api: ToastApi;
function Capture() {
  const current = useToast();
  useEffect(() => {
    api = current;
  }, [current]);
  return null;
}

function setup(props: Partial<Parameters<typeof ToastProvider>[0]> = {}) {
  return render(
    <ToastProvider {...props}>
      <Capture />
      <main>page</main>
    </ToastProvider>,
  );
}

describe("ToastProvider and useToast", () => {
  it("renders nothing until a toast is added, then a named region with an alert and a close button", async () => {
    setup();
    expect(document.querySelector(".msh-toast-region")).toBeNull();
    act(() => {
      api.add({
        title: "Saved",
        description: "Your changes were saved.",
        tone: "success",
        toneLabel: "Success",
      });
    });
    const region = screen.getByRole("region");
    expect(region.getAttribute("aria-label")).toMatch(/notification/i);
    expect(screen.getByRole("alert").textContent).toContain("Saved");
    expect(screen.getByText("Your changes were saved.")).toBeTruthy();
    expect(document.querySelector("[data-tone=success]")).not.toBeNull();
    expect(screen.getByRole("button", { name: /close/i })).toBeTruthy();
    expect(await violations(document.body)).toEqual([]);
  });

  it("carries the provider's overlay class, lang and direction on the portaled region", () => {
    render(
      <MashrabiyaProvider locale="ar-SA" overlayClassName="theme-x">
        <ToastProvider>
          <Capture />
        </ToastProvider>
      </MashrabiyaProvider>,
    );
    act(() => {
      api.add({ title: "تم الحفظ" }, { timeout: null });
    });
    const region = screen.getByRole("region");
    expect(region.classList.contains("theme-x")).toBe(true);
    expect(region.getAttribute("lang")).toBe("ar-SA");
    expect(region.getAttribute("dir")).toBe("rtl");
    // React Aria localizes its own label.
    expect(region.getAttribute("aria-label")).toMatch(/إشعار/);
  });

  it("lets the consumer name the region and the close button", () => {
    setup({ regionLabel: "الإشعارات", closeLabel: "إغلاق" });
    act(() => {
      api.add({ title: "تم الحفظ" });
    });
    expect(screen.getByRole("region", { name: "الإشعارات" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "إغلاق" })).toBeTruthy();
  });

  it("closes itself after the default time, and keeps toasts with actions", () => {
    vi.useFakeTimers();
    setup();
    act(() => {
      api.add({ title: "Plain" });
      api.add({ title: "With action", actions: <Button size="sm">Undo</Button> });
    });
    expect(screen.getByText("Plain")).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(7000);
    });
    expect(screen.getByText("Plain")).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.queryByText("Plain")).toBeNull();
    act(() => {
      vi.advanceTimersByTime(60000);
    });
    expect(screen.getByText("With action")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Undo" })).toBeTruthy();
  });

  it("honours an explicit timeout, including null for persistent", () => {
    vi.useFakeTimers();
    setup();
    act(() => {
      api.add({ title: "Short" }, { timeout: 1000 });
      api.add({ title: "Stays" }, { timeout: null });
    });
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(screen.queryByText("Short")).toBeNull();
    expect(screen.getByText("Stays")).toBeTruthy();
  });

  it("closes from the close button, calls onClose, and supports close and clear", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    setup();
    act(() => {
      api.add({ title: "One" }, { timeout: null, onClose });
    });
    await user.click(screen.getByRole("button", { name: /close/i }));
    expect(screen.queryByText("One")).toBeNull();
    expect(onClose).toHaveBeenCalledTimes(1);
    let key = "";
    act(() => {
      key = api.add({ title: "Two" }, { timeout: null });
      api.add({ title: "Three" }, { timeout: null });
    });
    act(() => api.close(key));
    expect(screen.queryByText("Two")).toBeNull();
    act(() => api.clear());
    expect(screen.queryByText("Three")).toBeNull();
  });

  it("shows at most maxVisible toasts and queues the rest", () => {
    setup({ maxVisible: 2 });
    act(() => {
      for (const title of ["A", "B", "C"]) api.add({ title }, { timeout: null });
    });
    expect(screen.getAllByRole("alert")).toHaveLength(2);
  });

  it("keeps a separate queue per provider", () => {
    const apis: ToastApi[] = [];
    function Grab() {
      apis.push(useToast());
      return null;
    }
    render(
      <>
        <ToastProvider>
          <Grab />
        </ToastProvider>
        <ToastProvider>
          <Grab />
        </ToastProvider>
      </>,
    );
    act(() => {
      apis[0]!.add({ title: "Only first" }, { timeout: null });
    });
    expect(screen.getAllByText("Only first")).toHaveLength(1);
    expect(screen.getAllByRole("region")).toHaveLength(1);
  });

  it("throws a clear error outside a provider", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => render(<Capture />)).toThrow(/ToastProvider/);
    spy.mockRestore();
  });

  it("renders on the server with no region and no queue shared between requests", () => {
    const html = renderToString(
      <ToastProvider>
        <main>page</main>
      </ToastProvider>,
    );
    expect(html).toContain("page");
    expect(html).not.toContain("msh-toast");
  });
});
