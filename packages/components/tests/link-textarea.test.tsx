import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { createRef, useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { Link, Textarea } from "../src/index.js";

afterEach(cleanup);

async function violations(node: Element) {
  const result = await axe.run(node, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  return result.violations.map((v) => v.id);
}

describe("Link", () => {
  it("renders an anchor with the style contract and forwards its ref", async () => {
    const ref = createRef<HTMLAnchorElement>();
    const { container } = render(
      <Link ref={ref} href="/services" className="extra">
        الخدمات
      </Link>,
    );
    const link = screen.getByRole("link", { name: "الخدمات" });
    expect(ref.current).toBe(link);
    expect(link.getAttribute("href")).toBe("/services");
    expect(link.className).toBe("msh-link extra");
    expect(link.getAttribute("data-variant")).toBe("primary");
    expect(link.hasAttribute("data-size")).toBe(false);
    expect(link.hasAttribute("data-standalone")).toBe(false);
    expect(await violations(container)).toEqual([]);
  });

  it("drops an unsafe URL and marks the anchor", () => {
    const { container } = render(<Link href="javascript:alert(1)">Bad</Link>);
    const anchor = container.querySelector("a")!;
    expect(anchor.hasAttribute("href")).toBe(false);
    expect(anchor.hasAttribute("data-blocked")).toBe(true);
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("protects the opener on new-tab links and keeps the consumer's rel", () => {
    render(
      <>
        <Link href="https://example.com" target="_blank">
          A
        </Link>
        <Link href="https://example.com/b" target="_blank" rel="external noopener">
          B
        </Link>
        <Link href="/c">C</Link>
      </>,
    );
    const rel = (name: string) => screen.getByRole("link", { name }).getAttribute("rel");
    expect(rel("A")).toBe("noopener noreferrer");
    expect(rel("B")).toBe("external noopener noreferrer");
    expect(rel("C")).toBeNull();
  });

  it("matches the new-tab target regardless of case", () => {
    render(
      <Link href="https://example.com" target="_BLANK">
        Upper
      </Link>,
    );
    expect(screen.getByRole("link").getAttribute("rel")).toBe("noopener noreferrer");
  });
});

describe("Textarea", () => {
  it("wires label, description and error to a textarea", async () => {
    const { container } = render(
      <Textarea label="الوصف" description="باختصار" errorMessage="الوصف مطلوب" isInvalid isRequired />,
    );
    const area = screen.getByRole("textbox", { name: "الوصف" });
    expect(area.tagName).toBe("TEXTAREA");
    expect(area.getAttribute("aria-invalid")).toBe("true");
    const described = (area.getAttribute("aria-describedby") ?? "")
      .split(" ")
      .map((id) => document.getElementById(id)?.textContent);
    expect(described).toEqual(expect.arrayContaining(["باختصار", "الوصف مطلوب"]));
    expect(await violations(container)).toEqual([]);
  });

  it("accepts new lines, works controlled, and passes rows and direction", async () => {
    const ref = createRef<HTMLTextAreaElement>();
    function Controlled() {
      const [value, setValue] = useState("");
      return (
        <>
          <Textarea
            ref={ref}
            label="Notes"
            rows={5}
            inputDirection="auto"
            value={value}
            onChange={setValue}
          />
          <output>{JSON.stringify(value)}</output>
        </>
      );
    }
    render(<Controlled />);
    await userEvent.type(screen.getByRole("textbox"), "a{Enter}b");
    expect(screen.getByRole("status").textContent).toBe('"a\\nb"');
    expect(ref.current?.rows).toBe(5);
    expect(ref.current?.getAttribute("dir")).toBe("auto");
  });
});
