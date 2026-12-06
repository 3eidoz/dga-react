import { cleanup, render, screen } from "@testing-library/react";
import axe from "axe-core";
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
