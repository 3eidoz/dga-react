import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";

const stories = [
  "components-button--variants",
  "components-textinput--states",
  "components-alert--tones",
  "components-alert--dismiss",
  "components-link--variants",
  "components-textarea--states",
];
const locales = [
  { id: "ar-SA", dir: "rtl" },
  { id: "en", dir: "ltr" },
];

async function open(page: Page, story: string, locale: string) {
  await page.goto(`/iframe.html?id=${story}&viewMode=story&globals=locale:${locale};a11y.manual:!true`);
  await page.locator("#storybook-root :is(.msh-button, .msh-field, .msh-alert, .msh-link)").first().waitFor();
}

for (const story of stories) {
  for (const locale of locales) {
    test(`${story} ${locale.id}: direction, axe (WCAG 2.2 AA) and reflow`, async ({ page }, info) => {
      await open(page, story, locale.id);
      await expect(page.locator("html")).toHaveAttribute("dir", locale.dir);
      const result = await new AxeBuilder({ page })
        .include("#storybook-root")
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
      await page.screenshot({ path: info.outputPath(`${story}-${locale.id}.png`), fullPage: true });
      await page.setViewportSize({ width: 320, height: 800 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    });
  }
}

test("alert accent bar follows the reading direction", async ({ page }) => {
  for (const [locale, side] of [
    ["ar-SA", "Right"],
    ["en", "Left"],
  ] as const) {
    await open(page, "components-alert--tones", locale);
    const width = await page
      .locator(".msh-alert")
      .first()
      .evaluate((el, s) => getComputedStyle(el)[`border${s}Width` as "borderLeftWidth"], side);
    expect(width).toBe("8px");
  }
});

test("keyboard focus is visible and sizes match the specification", async ({ page, browserName }) => {
  await open(page, "components-button--variants", "en");
  const first = page.locator(".msh-button").first();
  // WebKit follows the macOS setting that excludes buttons from Tab, so use Alt+Tab there.
  await page.keyboard.press(browserName === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab");
  await expect(first).toBeFocused();
  await expect(first).toHaveCSS("outline-style", "solid");
  await expect(first).toHaveCSS("outline-width", "2px");
  for (const [size, height] of [
    ["lg", 40],
    ["md", 32],
    ["sm", 24],
  ] as const) {
    expect((await page.locator(`.msh-button[data-size="${size}"]`).first().boundingBox())?.height).toBe(
      height,
    );
  }
  await expect(first).toHaveCSS("background-color", "rgb(27, 131, 84)");
});

test("consumer overrides work on the root and on a subtree", async ({ page }) => {
  await open(page, "components-button--variants", "en");
  const first = page.locator(".msh-button").first();
  await page.addStyleTag({ content: ":root { --msh-color-green-600: rgb(1, 2, 3); }" });
  await expect(first).toHaveCSS("background-color", "rgb(1, 2, 3)");
  await page.evaluate(() => {
    document
      .querySelector<HTMLElement>("#storybook-root")!
      .style.setProperty("--msh-semantic-action-primary", "rgb(4, 5, 6)");
  });
  await expect(first).toHaveCSS("background-color", "rgb(4, 5, 6)");
});

test("a pending button does not react to hover", async ({ page, isMobile }) => {
  test.skip(isMobile, "no hover on touch devices");
  await open(page, "components-button--variants", "en");
  const pending = page.locator(".msh-button[data-pending]");
  await pending.hover();
  await expect(pending).toHaveCSS("background-color", "rgb(27, 131, 84)");
});

test("link hover and pressed colours keep text contrast", async ({ page, isMobile }) => {
  test.skip(isMobile, "no hover on touch devices");
  await open(page, "components-link--variants", "en");
  const link = page.locator(".msh-link").first();
  await expect(link).toHaveCSS("text-decoration-line", "underline");
  await expect(page.locator(".msh-link[data-standalone]")).toHaveCSS("text-decoration-line", "none");
  await link.hover();
  await expect(link).toHaveCSS("color", "rgb(22, 106, 69)");
  await page.mouse.down();
  await expect(link).toHaveCSS("color", "rgb(16, 70, 49)");
  await page.mouse.up();
});

test("textarea has the specified minimum height and resizes vertically only", async ({ page }) => {
  await open(page, "components-textarea--states", "ar-SA");
  const area = page.locator(".msh-field__textarea").first();
  expect((await area.boundingBox())?.height).toBeGreaterThanOrEqual(96);
  await expect(area).toHaveCSS("resize", "vertical");
});

test("textarea keeps its height when text-input.css loads after textarea.css", async ({ page }) => {
  const css = (name: string) => readFileSync(`packages/styles/dist/${name}.css`, "utf8");
  await page.setContent(
    '<div class="msh-field"><textarea class="msh-field__input msh-field__textarea"></textarea></div>',
  );
  for (const name of ["base", "textarea", "text-input"]) await page.addStyleTag({ content: css(name) });
  await expect(page.locator("textarea")).toHaveCSS("min-height", "96px");
});
