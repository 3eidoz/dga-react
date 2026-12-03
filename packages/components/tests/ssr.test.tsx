// @vitest-environment node
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Alert, Button, Link, Textarea, TextInput } from "../src/index.js";

describe("server rendering", () => {
  it("renders without a DOM and produces stable markup", () => {
    const page = () => (
      <div dir="rtl" lang="ar">
        <Alert title="تنبيه" />
        <TextInput label="الاسم" description="كما في الهوية" />
        <Button>متابعة</Button>
        <Textarea label="الوصف" />
        <Link href="/terms">الشروط</Link>
      </div>
    );
    expect(typeof window).toBe("undefined");
    const html = renderToString(page());
    expect(html).toContain("msh-field__input");
    expect(html).toContain("msh-field__textarea");
    expect(html).toContain('href="/terms"');
    expect(renderToString(page())).toBe(html);
  });
});
