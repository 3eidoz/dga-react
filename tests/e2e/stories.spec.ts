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
  "components-checkbox--states",
  "components-checkbox--group",
];
const locales = [
  { id: "ar-SA", dir: "rtl" },
  { id: "en", dir: "ltr" },
];

async function open(page: Page, story: string, locale: string) {
  await page.goto(`/iframe.html?id=${story}&viewMode=story&globals=locale:${locale};a11y.manual:!true`);
  await page
    .locator("#storybook-root :is(.msh-button, .msh-field, .msh-alert, .msh-link, .msh-checkbox)")
    .first()
    .waitFor();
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

test("checkbox sizes, mixed state and select all work in the browser", async ({ page }) => {
  await open(page, "components-checkbox--states", "ar-SA");
  for (const [size, px] of [
    ["md", 24],
    ["sm", 20],
    ["xs", 16],
  ] as const) {
    const box = await page
      .locator(`.msh-checkbox[data-size="${size}"] .msh-checkbox__box`)
      .first()
      .boundingBox();
    expect([box?.width, box?.height]).toEqual([px, px]);
    const row = await page
      .locator(`.msh-checkbox[data-size="${size}"] .msh-checkbox__control`)
      .first()
      .boundingBox();
    expect(row?.height).toBeGreaterThanOrEqual(24);
  }
  await open(page, "components-checkbox--group", "en");
  const all = page.getByRole("checkbox", { name: "All channels" });
  await expect(all).toHaveJSProperty("indeterminate", true);
  await page.getByText("All channels").click();
  await expect(all).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Post" })).toBeChecked();
});

test("checkbox.css works with base.css alone", async ({ page }) => {
  const css = (name: string) => readFileSync(`packages/styles/dist/${name}.css`, "utf8");
  await page.setContent(
    '<div class="msh-checkbox" data-size="md"><label class="msh-checkbox__control" data-selected><span class="msh-checkbox__box"></span>x</label><span class="msh-field__error">e</span></div>',
  );
  for (const name of ["base", "checkbox"]) await page.addStyleTag({ content: css(name) });
  await expect(page.locator(".msh-checkbox__box")).toHaveCSS("background-color", "rgb(27, 131, 84)");
  await expect(page.locator(".msh-field__error")).toHaveCSS("color", "rgb(180, 35, 24)");
});

const checkboxMarkup = (attrs: string) =>
  `<div class="msh-checkbox" data-size="md" data-variant="primary"><label class="msh-checkbox__control" ${attrs}><span class="msh-checkbox__box"></span>x</label></div>`;

for (const state of ["data-hovered", "data-pressed"]) {
  test(`invalid checked box stays red with ${state}`, async ({ page }) => {
    await page.setContent(checkboxMarkup(`data-selected data-invalid ${state}`));
    await page.addStyleTag({ content: readFileSync("packages/styles/dist/index.css", "utf8") });
    await expect(page.locator(".msh-checkbox__box")).toHaveCSS("background-color", "rgb(180, 35, 24)");
  });
}

test("forced colours ignore authored hover and pressed colours", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "forced colours emulation");
  await page.emulateMedia({ forcedColors: "active" });
  const styles = async (attrs: string) => {
    await page.setContent(checkboxMarkup(attrs));
    await page.addStyleTag({ content: readFileSync("packages/styles/dist/index.css", "utf8") });
    return page.locator(".msh-checkbox__box").evaluate((el) => {
      const s = getComputedStyle(el);
      return [s.backgroundColor, s.borderTopColor, s.boxShadow];
    });
  };
  for (const base of ["", "data-selected", "data-selected data-invalid"]) {
    const rest = await styles(base);
    for (const state of ["data-hovered", "data-pressed"])
      expect(await styles(`${base} ${state}`)).toEqual(rest);
  }
});
