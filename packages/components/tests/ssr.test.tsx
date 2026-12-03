// @vitest-environment node
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Alert, Button, TextInput } from "../src/index.js";

describe("server rendering", () => {
  it("renders without a DOM and produces stable markup", () => {
    const page = () => (
      <div dir="rtl" lang="ar">
        <Alert title="تنبيه" />
        <TextInput label="الاسم" description="كما في الهوية" />
        <Button>متابعة</Button>
      </div>
    );
    expect(typeof window).toBe("undefined");
    const html = renderToString(page());
    expect(html).toContain("msh-field__input");
    expect(renderToString(page())).toBe(html);
  });
});
