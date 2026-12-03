import { describe, expect, it } from "vitest";
import { safeUrl } from "../src/index.js";

describe("safeUrl", () => {
  it.each([
    "https://example.com/a?b=1#c",
    "HTTP://example.com",
    "mailto:help@example.com",
    "tel:+966500000000",
    "/services/permits",
    "services?next=javascript:alert(1)",
    "./a",
    "../a",
    "#section",
    "?page=2",
    "الخدمات/تجديد",
    "/a:b",
  ])("allows %s", (url) => {
    expect(safeUrl(url)).toBe(url);
  });

  it.each([
    "javascript:alert(1)",
    "JaVaScRiPt:alert(1)",
    "  javascript:alert(1)",
    "\u0001javascript:alert(1)",
    "java\tscript:alert(1)",
    "java\nscript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "vbscript:msgbox(1)",
    "file:///etc/passwd",
    "blob:https://example.com/id",
    "intent://scan",
    "//evil.example",
    "\\\\evil.example",
    "/\\evil.example",
    "/\t/evil.example",
  ])("rejects %j", (url) => {
    expect(safeUrl(url)).toBeUndefined();
  });

  it("trims what the URL parser would ignore", () => {
    expect(safeUrl("  https://example.com \n")).toBe("https://example.com");
  });
});
