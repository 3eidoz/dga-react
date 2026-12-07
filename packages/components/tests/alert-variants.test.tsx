import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { Alert, Button } from "../src/index.js";

afterEach(cleanup);

const alertOf = (c: HTMLElement) => c.querySelector(".msh-alert") as HTMLElement;

describe("Alert appearance and actions", () => {
  it("is tinted by default and marks the white style", () => {
    const { container, rerender } = render(<Alert title="إشعار" />);
    expect(alertOf(container).hasAttribute("data-appearance")).toBe(false);
    rerender(<Alert title="إشعار" appearance="white" />);
    expect(alertOf(container).dataset.appearance).toBe("white");
  });

  it("renders no actions element unless actions are given", () => {
    const { container, rerender } = render(<Alert title="إشعار" actions={false} />);
    expect(container.querySelector(".msh-alert__actions")).toBeNull();
    rerender(<Alert title="إشعار" actions={<Button>عرض</Button>} />);
    expect(container.querySelector(".msh-alert__actions")).not.toBeNull();
  });

  it("puts the actions after the dismiss button, so Tab reaches the message actions last", () => {
    const { container } = render(
      <Alert title="إشعار" onDismiss={() => {}} dismissLabel="إغلاق" actions={<Button>عرض</Button>} />,
    );
    const order = [...alertOf(container).children].map((el) => el.className);
    expect(order).toEqual([
      "msh-alert__icon",
      "msh-alert__content",
      "msh-alert__dismiss",
      "msh-alert__actions",
    ]);
    expect(screen.getByRole("button", { name: "عرض" })).toBeTruthy();
  });

  it("has no axe violations with actions in Arabic", async () => {
    document.documentElement.lang = "ar-SA";
    document.documentElement.dir = "rtl";
    const { container } = render(
      <Alert
        tone="danger"
        appearance="white"
        title="تعذر الحفظ"
        actions={<Button size="md">إعادة المحاولة</Button>}
      >
        تفاصيل الخطأ
      </Alert>,
    );
    const result = await axe.run(container, {
      rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
    });
    expect(result.violations.map((v) => v.id)).toEqual([]);
  });
});

function Page({ withBefore = true, withAfter = true, focusBefore = false, keep = false }) {
  const [open, setOpen] = useState(true);
  return (
    <>
      {withBefore && <button id="before">قبل</button>}
      {open && (
        <Alert
          title="إشعار"
          dismissLabel="إغلاق"
          onDismiss={() => {
            if (focusBefore) document.getElementById("before")!.focus();
            if (!keep) setOpen(false);
          }}
        >
          <a href="#inside">داخل التنبيه</a>
        </Alert>
      )}
      <button tabIndex={-1}>غير قابل للتنقل</button>
      {withAfter && <button id="after">بعد</button>}
    </>
  );
}

const close = () => userEvent.click(screen.getByRole("button", { name: "إغلاق" }));

describe("Alert focus after dismissal", () => {
  it("moves focus to the next focusable element, skipping tabindex -1", async () => {
    render(<Page />);
    await close();
    await waitFor(() => expect(document.activeElement?.id).toBe("after"));
  });

  it("falls back to the previous focusable element when nothing follows", async () => {
    render(<Page withAfter={false} />);
    await close();
    await waitFor(() => expect(document.activeElement?.id).toBe("before"));
  });

  it("keeps the consumer's choice when onDismiss moves focus itself", async () => {
    render(<Page focusBefore />);
    await close();
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(document.activeElement?.id).toBe("before");
  });

  it("leaves focus alone when the consumer keeps the alert", async () => {
    render(<Page keep />);
    await close();
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "إغلاق" }));
  });
});
