import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import axe from "axe-core";
import { useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DatePicker, MashrabiyaProvider } from "../src/index.js";

afterEach(cleanup);

async function violations(node: Element) {
  const result = await axe.run(node, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  return result.violations.map((v) => v.id);
}

const base = { label: "تاريخ الميلاد", calendarButtonLabel: "فتح التقويم" };
const segments = (c: HTMLElement) =>
  Array.from(c.querySelectorAll("[data-type]:not([data-type=literal])")).map(
    (s) => `${s.getAttribute("data-type")}:${s.textContent}`,
  );

describe("DatePicker", () => {
  it("is a named group with a date field and a labelled calendar button", () => {
    render(<DatePicker {...base} defaultValue="2026-12-09" />);
    expect(screen.getByRole("group", { name: /تاريخ الميلاد/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /فتح التقويم/ })).toBeTruthy();
    expect(screen.getAllByRole("spinbutton").length).toBe(3);
  });

  it("shows the Gregorian value in the Gregorian calendar", () => {
    const { container } = render(
      <MashrabiyaProvider locale="en-US">
        <DatePicker {...base} defaultValue="2026-12-09" calendar="gregory" />
      </MashrabiyaProvider>,
    );
    expect(segments(container as HTMLElement)).toEqual(["month:12", "day:9", "year:2026"]);
  });

  it("shows the same date in Umm al-Qura when asked, and still reports Gregorian", () => {
    const onChange = vi.fn();
    const { container } = render(
      <MashrabiyaProvider locale="en-US">
        <DatePicker {...base} defaultValue="2026-12-09" calendar="islamic-umalqura" onChange={onChange} />
      </MashrabiyaProvider>,
    );
    expect(segments(container as HTMLElement).join(" ")).toContain("year:1448");
    const day = container.querySelector("[data-type=day]") as HTMLElement;
    day.focus();
    // 1448-06-29 minus one day is 1448-06-28, which is 2026-12-08 in the Gregorian calendar.
    fireEvent.keyDown(day, { key: "ArrowDown" });
    expect(onChange).toHaveBeenCalledWith("2026-12-08");
  });

  it("does not pick the calendar from the locale", () => {
    const { container } = render(
      <MashrabiyaProvider locale="ar-SA">
        <DatePicker {...base} defaultValue="2026-12-09" />
      </MashrabiyaProvider>,
    );
    // Arabic-Indic digits: 2026 is ٢٠٢٦ and the Hijri year 1448 would be ١٤٤٨.
    expect(segments(container as HTMLElement).join(" ")).toContain("٢٠٢٦");
    expect(segments(container as HTMLElement).join(" ")).not.toContain("١٤٤٨");
  });

  it("keeps a locale numerals extension when it sets the calendar", () => {
    const { container } = render(
      <MashrabiyaProvider locale="ar-SA-u-nu-latn">
        <DatePicker {...base} defaultValue="2026-12-09" calendar="islamic-umalqura" />
      </MashrabiyaProvider>,
    );
    expect(segments(container as HTMLElement).join(" ")).toMatch(/1448/);
  });

  it("treats a malformed value as empty instead of throwing", () => {
    expect(() => render(<DatePicker {...base} value="not-a-date" />)).not.toThrow();
  });

  it("submits the Gregorian string through a hidden input when named", () => {
    const { container } = render(
      <DatePicker {...base} name="birth" defaultValue="2026-12-09" calendar="islamic-umalqura" />,
    );
    const input = container.querySelector("input[name=birth]") as HTMLInputElement;
    expect(input.value).toBe("2026-12-09");
  });

  it("opens a dialog with a calendar grid and selects a day as a string", () => {
    const onChange = vi.fn();
    render(<DatePicker {...base} defaultValue="2026-12-09" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: /فتح التقويم/ }));
    const dialog = screen.getByRole("dialog");
    const grid = within(dialog).getByRole("grid");
    expect(grid).toBeTruthy();
    const cells = within(grid).getAllByRole("button");
    const target = cells.find((c) => c.textContent === "15" && !c.hasAttribute("data-outside-month"));
    expect(target).toBeTruthy();
    fireEvent.click(target!);
    expect(onChange).toHaveBeenCalledWith("2026-12-15");
  });

  it("works controlled with a string", () => {
    function Controlled() {
      const [v, setV] = useState<string | null>("2026-12-09");
      return (
        <>
          <DatePicker {...base} value={v} onChange={setV} />
          <output data-testid="v">{String(v)}</output>
        </>
      );
    }
    const { container } = render(<Controlled />);
    const day = container.querySelector("[data-type=day]") as HTMLElement;
    day.focus();
    fireEvent.keyDown(day, { key: "ArrowUp" });
    expect(screen.getByTestId("v").textContent).toBe("2026-12-10");
    expect(container.querySelector("[data-type=day]")?.textContent).toBe("10");
  });

  it("shows the error message when invalid and links the description", () => {
    render(<DatePicker {...base} isInvalid errorMessage="اختر تاريخًا صحيحًا" description="اكتب التاريخ" />);
    expect(screen.getByText("اختر تاريخًا صحيحًا")).toBeTruthy();
    expect(screen.getByText("اكتب التاريخ")).toBeTruthy();
  });

  it("renders on the server without throwing", () => {
    const html = renderToString(
      <MashrabiyaProvider locale="ar-SA">
        <DatePicker {...base} defaultValue="2026-12-09" calendar="islamic-umalqura" />
      </MashrabiyaProvider>,
    );
    expect(html).toContain("msh-datepicker");
  });

  it("has no axe violations closed or open", async () => {
    const { container } = render(
      <DatePicker {...base} defaultValue="2026-12-09" description="اكتب التاريخ" />,
    );
    expect(await violations(container)).toEqual([]);
    fireEvent.click(screen.getByRole("button", { name: /فتح التقويم/ }));
    expect(await violations(document.body)).toEqual([]);
  });
});
