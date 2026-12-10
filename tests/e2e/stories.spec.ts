import AxeBuilder from "@axe-core/playwright";
import { expect, test, type FileChooser, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";

const stories = [
  "components-button--variants",
  "components-button--new-styles",
  "components-button--on-color",
  "components-button--destructive",
  "components-button--icons-and-sizes",
  "components-textinput--states",
  "components-textinput--appearances",
  "components-textarea--appearances",
  "components-dropdowninput--appearances",
  "components-textinput--addons",
  "components-alert--tones",
  "components-alert--dismiss",
  "components-alert--white-and-actions",
  "components-link--variants",
  "components-textarea--states",
  "components-checkbox--states",
  "components-checkbox--group",
  "components-radio--states",
  "components-dropdowninput--states",
  "components-breadcrumbs--trails",
  "components-breadcrumbs--collapsed",
  "components-accordion--sizes",
  "components-accordion--variations",
  "components-card--effects",
  "components-card--composition",
  "components-card--expandable",
  "components-card--selectable",
  "components-tag--tones",
  "components-tag--sizes-and-shapes",
  "components-radio--unmatched-values",
  "components-radio--clearing-the-value",
  "components-button--pending-on-press",
  "components-alert--live-alerts",
  "components-tooltip--styles",
  "components-modal--confirmation",
  "components-dropdownmenu--sections",
  "components-progress-bar--sizes-and-tones",
  "components-progress-bar--states",
  "components-date-picker--calendars",
  "components-date-picker--states",
  "components-date-picker--controlled",
  "components-notification--tones",
  "components-notification--dismissible",
  "components-toast--types",
  "components-rating--interactive",
  "components-rating--read-only",
  "components-search-box--default",
  "components-search-box--with-suggestions",
  "components-table--variants",
  "components-table--sorting",
  "components-table--selection",
  "components-file-upload--single",
  "components-file-upload--multiple",
  "components-file-upload--states",
  "components-radial-stepper--sizes",
  "components-radial-stepper--tones",
  "components-progress-indicator--horizontal",
  "components-progress-indicator--vertical",
  "components-pagination--sizes",
  "components-pagination--client-state",
  "components-skiplink--default",
  "components-footer--default",
  "components-footer--dark-green",
  "components-tabs--sizes",
  "components-tabs--vertical",
  "components-tableofcontents--static",
  "components-navigationheader--default",
  "components-navigationheader--full-width",
  "components-navigationdrawer--white",
  "components-navigationdrawer--gray",
  "components-navigationdrawer--green",
  "components-secondnavigationheader--gray",
  "components-secondnavigationheader--primary",
  "components-dropdownmenu--selection",
  "components-modal--centered",
  "components-tooltip--placements",
  "foundations-overview--overview",
  "foundations-color-system--color-system",
  "foundations-typography--typography",
  "foundations-spacing-and-radius--spacing-and-radius",
  "foundations-elevation--elevation",
  "foundations-icons--icons",
  "assets-browser--default",
];
const locales = [
  { id: "ar-SA", dir: "rtl" },
  { id: "en", dir: "ltr" },
];

async function open(page: Page, story: string, locale: string) {
  await page.goto(`/iframe.html?id=${story}&viewMode=story&globals=locale:${locale};a11y.manual:!true`);
  await page
    .locator(
      "#storybook-root :is(.sg-page, .msh-button, .msh-field, .msh-alert, .msh-link, .msh-checkbox, .msh-radio, .msh-dropdown, .msh-tag, .msh-card, .msh-accordion, .msh-breadcrumbs, .msh-pagination, .msh-progress, .msh-steps, .msh-radial, .msh-upload, .msh-datepicker, .msh-table-wrap, .msh-notification, .msh-toast-demo, .msh-rating, .msh-rating-display, .msh-search, .msh-skip-link, .msh-footer, .msh-tabs, .msh-toc, .msh-nav-header, .msh-second-nav, .msh-nav-drawer, .asb)",
    )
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
      // Browsers cap screenshots at 32767px; long foundation pages (the color tokens) can exceed it.
      const path = info.outputPath(`${story}-${locale.id}.png`);
      await page.screenshot({ path, fullPage: true }).catch(async (error: Error) => {
        if (!error.message.includes("32767")) throw error;
        await page.screenshot({ path });
      });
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

test("a button that becomes pending fills a live region that was already on the page", async ({ page }) => {
  await open(page, "components-button--pending-on-press", "en");
  const button = page.getByRole("button", { name: "Submit request" });
  const status = page.getByRole("status");
  // The region must exist, empty, before the change, or screen readers do not announce it.
  await expect(status).toHaveCount(1);
  await expect(status).toHaveText("");
  // Keyboard, not click: WebKit does not focus a button on click.
  await button.focus();
  await page.keyboard.press("Enter");
  await expect(status).toHaveText("Submitting your request");
  await expect(button).toHaveAttribute("aria-disabled", "true");
  await expect(button).toBeFocused();
});

test("live alerts appear after a press: assertive as role alert, polite inside a status region", async ({
  page,
}) => {
  await open(page, "components-alert--live-alerts", "en");
  const status = page.getByRole("status");
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(status).toHaveText("");
  await page.getByRole("button", { name: "Submit request" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("alert")).toContainText("Your request was not sent");
  const save = page.getByRole("button", { name: "Save draft" });
  await save.focus();
  await page.keyboard.press("Enter");
  await expect(status).toContainText("Draft saved");
  // Announced without taking focus away from the control the user pressed.
  await expect(save).toBeFocused();
});

test("closing an alert moves focus to the next control instead of the page", async ({ page }) => {
  for (const [locale, close, next] of [
    ["en", "Close", "Show the alert again"],
    ["ar-SA", "إغلاق", "إظهار التنبيه مرة أخرى"],
  ] as const) {
    await open(page, "components-alert--dismiss", locale);
    await page.getByRole("button", { name: close }).focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".msh-alert")).toHaveCount(0);
    await expect(page.getByRole("button", { name: next })).toBeFocused();
  }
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

test("radio arrow keys follow the right-to-left row", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard behaviour is covered on desktop engines");
  await open(page, "components-radio--states", "ar-SA");
  const row = page.locator('.msh-radio-group[data-orientation="horizontal"]');
  await row.locator('input[value="email"]').focus();
  await page.keyboard.press("ArrowRight");
  await expect(row.locator('input[value="sms"]')).toBeChecked();
  const first = await row.locator(".msh-radio").nth(0).boundingBox();
  const second = await row.locator(".msh-radio").nth(1).boundingBox();
  expect(first!.x).toBeGreaterThan(second!.x);
});

const radioMarkup = (attrs: string) =>
  `<div class="msh-radio" data-variant="primary"><label class="msh-radio__control" ${attrs}><span class="msh-radio__circle"></span>x</label><span class="msh-field__description">d</span></div>`;
const dot = (page: Page) =>
  page.locator(".msh-radio__circle").evaluate((el) => getComputedStyle(el, "::after").backgroundColor);

test("radio.css works with base.css alone and invalid stays red on hover and press", async ({ page }) => {
  for (const state of ["", "data-hovered", "data-pressed"]) {
    await page.setContent(radioMarkup(`data-selected data-invalid ${state}`));
    for (const name of ["base", "radio"])
      await page.addStyleTag({ content: readFileSync(`packages/styles/dist/${name}.css`, "utf8") });
    expect(await dot(page)).toBe("rgb(180, 35, 24)");
    await expect(page.locator(".msh-field__description")).toHaveCSS("padding-left", "40px");
  }
});

test("radio keeps a visible dot in forced colours", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "forced colours emulation");
  await page.emulateMedia({ forcedColors: "active" });
  const seen = new Set<string>();
  for (const state of ["", "data-hovered", "data-pressed"]) {
    await page.setContent(radioMarkup(`data-selected ${state}`));
    await page.addStyleTag({ content: readFileSync("packages/styles/dist/index.css", "utf8") });
    const background = await page
      .locator(".msh-radio__circle")
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(await dot(page)).not.toBe(background);
    seen.add(await dot(page));
  }
  expect(seen.size).toBe(1);
});

for (const [name, index] of [
  ["an empty value", 0],
  ["a disabled selected option", 1],
] as const) {
  test(`Tab reaches a radio group with ${name}`, async ({ page, browserName, isMobile }) => {
    test.skip(isMobile, "keyboard behaviour is covered on desktop engines");
    // Known limitation: WebKit skips every other radio while the checked one is disabled, even with a tabindex.
    test.fail(browserName === "webkit" && index === 1, "WebKit native radio behaviour");
    const tab = browserName === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab";
    await open(page, "components-radio--unmatched-values", "en");
    const first = page.locator(".msh-radio-group").nth(index).locator('input[value="sms"]');
    // Start from the element just before the group under test.
    if (index === 0) await page.getByRole("button").focus();
    else await page.locator(".msh-radio-group").nth(0).locator('input[value="sms"]').focus();
    await page.keyboard.press(tab);
    await expect(first).toBeFocused({ timeout: 2000 });
    await page.keyboard.press("Space");
    await expect(first).toBeChecked();
  });
}

test("a radio group stays one tab stop after clearing and after form reset", async ({
  page,
  browserName,
  isMobile,
}) => {
  test.skip(isMobile, "keyboard behaviour is covered on desktop engines");
  const tab = browserName === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab";
  await open(page, "components-radio--clearing-the-value", "en");
  const groups = page.locator(".msh-radio-group");
  const clear = page.locator("#clear");
  const inFirst = () => groups.nth(0).locator("input:focus");
  const expectOneStop = async () => {
    await clear.focus();
    await page.keyboard.press(tab);
    await expect(inFirst()).toHaveCount(1);
    await page.keyboard.press(tab);
    await expect(inFirst()).toHaveCount(0);
  };

  await expectOneStop(); // empty string
  await clear.click();
  await expectOneStop(); // back to null
  await groups.nth(0).getByText("Post").click();
  await expectOneStop(); // selected
  await clear.click();
  await expectOneStop(); // cleared after a selection

  const second = groups.nth(1);
  await second.getByText("Post").click();
  const reset = page.locator('button[type="reset"]');
  await reset.click();
  await expect(second.locator("input:checked")).toHaveCount(0);
  await reset.focus();
  await page.keyboard.press(tab);
  await expect(second.locator("input:focus")).toHaveCount(1);
  await page.keyboard.press(tab);
  await expect(second.locator("input:focus")).toHaveCount(0);
});

for (const { id, dir } of locales) {
  test(`open dropdown ${id}: direction, width, axe, keyboard selection at 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await open(page, "components-dropdowninput--states", id);
    const field = page.locator(".msh-dropdown").first();
    const trigger = field.locator(".msh-dropdown__trigger");
    await trigger.focus();
    await page.keyboard.press("Enter");
    const popover = page.locator(".msh-dropdown__popover");
    await expect(popover).toBeVisible();
    await expect(popover).not.toHaveAttribute("data-entering", /.*/);
    await expect(page.locator(".msh-dropdown__item").first()).toHaveCSS("direction", dir);
    const a = (await trigger.boundingBox())!;
    const b = (await popover.boundingBox())!;
    expect(Math.abs(a.width - b.width)).toBeLessThan(1);
    expect(b.y).toBeGreaterThanOrEqual(0);
    expect(b.y + b.height).toBeLessThanOrEqual(640);
    const result = await new AxeBuilder({ page })
      .include(".msh-dropdown__popover")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(result.violations.map((v) => v.id)).toEqual([]);
    await page.keyboard.press("End");
    await page.keyboard.press("Enter");
    await expect(popover).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveText(id === "en" ? "Arar" : "عرعر");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
}

for (const { id, dir } of locales) {
  test(`tooltip ${id}: keyboard, direction, provider container, axe and fit at 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await open(page, "components-tooltip--placements", id);
    const trigger = page.locator(".msh-button").last();
    await trigger.focus();
    const tooltip = page.getByRole("tooltip");
    await expect(tooltip).toBeVisible();
    await expect(tooltip).toHaveCSS("direction", dir);
    await expect(tooltip).toHaveAttribute("data-inverted", "true");
    // Rendered by the Storybook frame's MashrabiyaProvider, not at the end of the body.
    await expect(page.locator(".msh-overlay-root .msh-tooltip")).toHaveCount(1);
    expect(await trigger.getAttribute("aria-describedby")).toBe(await tooltip.getAttribute("id"));
    const box = (await tooltip.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    const result = await new AxeBuilder({ page })
      .include(".msh-tooltip")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(result.violations.map((v) => v.id)).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(tooltip).toBeHidden();
    await expect(trigger).toBeFocused();
  });
}

for (const { id, dir } of locales) {
  test(`modal ${id}: focus, inert background, scroll lock, axe and fit at 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await open(page, "components-modal--confirmation", id);
    const trigger = page.locator(".msh-button").first();
    await trigger.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("alertdialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveCSS("direction", dir);
    await expect(page.locator(".msh-overlay-root .msh-modal")).toHaveCount(1);
    expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press("Tab");
      expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    }
    // The trigger is hidden from assistive technology while the modal is open.
    expect(await trigger.evaluate((el) => !!el.closest("[aria-hidden=true], [inert]"))).toBe(true);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe("hidden");
    const box = (await page.locator(".msh-modal").boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    const result = await new AxeBuilder({ page })
      .include(".msh-modal")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(result.violations.map((v) => v.id)).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });
}

for (const { id, dir } of locales) {
  test(`dropdown menu ${id}: keyboard, direction, edge alignment, axe and fit at 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await open(page, "components-dropdownmenu--sections", id);
    const trigger = page.locator(".msh-button").first();
    await trigger.focus();
    await page.keyboard.press("ArrowDown");
    const menu = page.getByRole("menu");
    await expect(menu).toBeVisible();
    await expect(page.locator(".msh-menu-popover")).not.toHaveAttribute("data-entering", /.*/);
    await expect(menu).toHaveCSS("direction", dir);
    await expect(page.locator(".msh-overlay-root .msh-menu")).toHaveCount(1);
    const items = page.getByRole("menuitem");
    await expect(items.first()).toBeFocused();
    await page.keyboard.press("ArrowDown");
    // The disabled item is skipped.
    await expect(items.nth(2)).toBeFocused();
    const t = (await trigger.boundingBox())!;
    const m = (await page.locator(".msh-menu-popover").boundingBox())!;
    // "bottom start": the menu's start edge lines up with the trigger's.
    if (dir === "ltr") expect(Math.abs(m.x - t.x)).toBeLessThan(2);
    else expect(Math.abs(m.x + m.width - (t.x + t.width))).toBeLessThan(2);
    expect(m.x).toBeGreaterThanOrEqual(0);
    expect(m.x + m.width).toBeLessThanOrEqual(320);
    const result = await new AxeBuilder({ page })
      .include(".msh-menu-popover")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(result.violations.map((v) => v.id)).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(trigger).toBeFocused();
  });
}

for (const { id, dir } of locales) {
  test(`pagination ${id}: arrows follow the reading direction, current bar, fit at 320px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await open(page, "components-pagination--client-state", id);
    const nav = page.locator(".msh-pagination");
    const prev = nav.locator(".msh-button").first();
    const next = nav.locator(".msh-button").last();
    await expect(prev).toBeDisabled();
    // Previous sits at the start edge and its arrow points to the start.
    const p = (await prev.boundingBox())!;
    const n = (await next.boundingBox())!;
    expect(dir === "ltr" ? p.x < n.x : p.x > n.x).toBe(true);
    const scale = await prev.locator("svg").evaluate((el) => getComputedStyle(el).scale);
    expect(scale).toBe(dir === "rtl" ? "-1 1" : "none");
    await next.click();
    const current = nav.locator('[aria-current="page"]');
    await expect(current).toHaveText("2");
    const bar = await current.evaluate((el) => {
      const after = getComputedStyle(el, "::after");
      return { width: after.width, height: after.height, color: after.backgroundColor };
    });
    expect(bar).toEqual({ width: "24px", height: "3px", color: "rgb(27, 131, 84)" });
    await expect(prev).toBeEnabled();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
}

test("the skip link appears on the first Tab and moves focus to the main landmark", async ({
  page,
  browserName,
}) => {
  await open(page, "components-skiplink--default", "en");
  const link = page.locator(".msh-skip-link");
  expect((await link.boundingBox())!.width).toBeLessThanOrEqual(1);
  // WebKit on macOS skips links on Tab unless the user turns that on; Option+Tab reaches them.
  await page.keyboard.press(browserName === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab");
  await expect(link).toBeFocused();
  expect((await link.boundingBox())!.width).toBeGreaterThan(40);
  await page.keyboard.press("Enter");
  await expect(page.locator("#story-main")).toBeFocused();
});

test("footer: two columns below 600px, wrapping groups above, rules follow the tone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await open(page, "components-footer--dark-green", "ar-SA");
  const groups = page.locator(".msh-footer__group");
  const a = (await groups.nth(0).boundingBox())!;
  const b = (await groups.nth(1).boundingBox())!;
  const c = (await groups.nth(2).boundingBox())!;
  expect(Math.abs(a.y - b.y)).toBeLessThan(1);
  expect(c.y).toBeGreaterThan(a.y + a.height - 1);
  await expect(page.locator(".msh-footer")).toHaveCSS("background-color", "rgb(7, 77, 49)");
  await expect(page.locator(".msh-footer__title").first()).toHaveCSS(
    "border-bottom-color",
    "rgba(255, 255, 255, 0.3)",
  );
  await page.setViewportSize({ width: 1327, height: 800 });
  const wide = await groups.evaluateAll(
    (els) => new Set(els.map((e) => Math.round(e.getBoundingClientRect().y))).size,
  );
  expect(wide).toBe(1);
});

for (const { id, dir } of locales) {
  test(`tabs ${id}: arrows follow the reading direction, indicator, list scrolls at 320px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await open(page, "components-tabs--sizes", id);
    const tabs = page.locator(".msh-tabs").first();
    const first = tabs.getByRole("tab").first();
    await first.focus();
    await page.keyboard.press(dir === "rtl" ? "ArrowLeft" : "ArrowRight");
    const second = tabs.getByRole("tab").nth(1);
    await expect(second).toBeFocused();
    await expect(second).toHaveAttribute("aria-selected", "true");
    const bar = await second.evaluate((el) => {
      const a = getComputedStyle(el, "::after");
      return { height: a.height, color: a.backgroundColor };
    });
    expect(bar).toEqual({ height: "3px", color: "rgb(27, 131, 84)" });
    await expect(second).toHaveCSS("outline-width", "3px");
    const list = tabs.getByRole("tablist");
    expect(await list.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    // End selects the last enabled tab, skipping the disabled one, and scrolls it into view.
    await page.keyboard.press("End");
    const last = tabs.getByRole("tab").last();
    await expect(last).toBeFocused();
    await expect(last).toBeInViewport();
  });
}

for (const { id, dir } of locales) {
  test(`table of contents ${id}: follows the scroll, bar at the start edge, guide lines`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 700 });
    await open(page, "components-tableofcontents--follows-scroll", id);
    const current = page.locator('.msh-toc__link[aria-current="location"]');
    await expect(current).toHaveAttribute("href", "#about");
    await page.evaluate(() => {
      const top = document.getElementById("fees")!.getBoundingClientRect().top;
      window.scrollBy(0, top - 10);
    });
    await expect(current).toHaveAttribute("href", "#fees");
    const link = (await current.boundingBox())!;
    const bar = await current.evaluate((el) => {
      const b = getComputedStyle(el, "::before");
      return { width: b.width, color: b.backgroundColor, left: b.left, right: b.right };
    });
    expect(bar.width).toBe("3px");
    expect(bar.color).toBe("rgb(27, 131, 84)");
    expect(dir === "ltr" ? bar.left : bar.right).toBe("0px");
    expect(link.width).toBeGreaterThan(0);
    const nested = page.locator(".msh-toc__list .msh-toc__list").first();
    await expect(nested).toHaveCSS(dir === "ltr" ? "border-left-width" : "border-right-width", "2px");
    // Following a link still moves focus to the heading, as plain in-page links do.
    await page.locator('.msh-toc__link[href="#steps"]').click();
    await expect(page.locator("#steps")).toBeFocused();
  });
}

test("dropdown.css works with base.css alone, in either load order with the field rules", async ({
  page,
}) => {
  const css = (name: string) => readFileSync(`packages/styles/dist/${name}.css`, "utf8");
  for (const order of [
    ["base", "dropdown"],
    ["base", "dropdown", "text-input"],
  ]) {
    await page.setContent(
      '<div class="msh-field msh-dropdown" data-size="lg"><button class="msh-field__input msh-dropdown__trigger">x<span class="msh-dropdown__chevron"></span></button></div>',
    );
    for (const name of order) await page.addStyleTag({ content: css(name) });
    await expect(page.locator("button")).toHaveCSS("display", "flex");
    await expect(page.locator("button")).toHaveCSS("min-height", "40px");
  }
});

test("card layout matches the Figma values and the stroke effect draws a border", async ({ page }) => {
  await open(page, "components-card--effects", "en");
  const read = (effect: string) =>
    page.locator(`.msh-card[data-effect="${effect}"]`).evaluate((el) => {
      const s = getComputedStyle(el);
      return {
        radius: s.borderTopLeftRadius,
        padding: s.paddingTop,
        gap: s.rowGap,
        shadow: s.boxShadow,
        border: s.borderTopWidth + " " + s.borderTopColor,
      };
    });
  const shadow = await read("shadow");
  expect(shadow).toMatchObject({ radius: "16px", padding: "16px", gap: "24px" });
  expect(shadow.shadow).not.toBe("none");
  const stroke = await read("stroke");
  expect(stroke.shadow).toBe("none");
  expect(stroke.border).toBe("1px rgb(210, 214, 219)");
  expect((await read("none")).shadow).toBe("none");
});

test("accordion opens with the keyboard and the chevron flips", async ({ page }) => {
  await open(page, "components-accordion--sizes", "ar-SA");
  const first = page.locator(".msh-accordion").nth(1).locator(".msh-accordion__trigger").first();
  await first.focus();
  await expect(first).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Space");
  await expect(first).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("Enter");
  await expect(first).toHaveAttribute("aria-expanded", "true");
  const panel = page.locator(`#${await first.getAttribute("aria-controls")}`);
  await expect(panel).toBeVisible();
  const heights = await page
    .locator(".msh-accordion")
    .evaluateAll((roots) =>
      roots.map((r) => r.querySelector(".msh-accordion__trigger")!.getBoundingClientRect().height),
    );
  expect(heights).toEqual([40, 48, 56]);
});

test("breadcrumb separators follow the reading direction and the fold keeps focus", async ({ page }) => {
  for (const [locale, flipped] of [
    ["ar-SA", true],
    ["en", false],
  ] as const) {
    await open(page, "components-breadcrumbs--collapsed", locale);
    const sep = page.locator(".msh-breadcrumbs__separator").first();
    const transform = await sep.evaluate((el) => getComputedStyle(el).transform);
    expect(transform === "none" ? false : transform.startsWith("matrix(-1")).toBe(flipped);
    const more = page.getByRole("button", { name: /.+/ }).filter({ has: page.locator("[aria-hidden]") });
    await more.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".msh-breadcrumbs__more")).toHaveCount(0);
    await expect(page.locator(".msh-breadcrumbs__item a:focus")).toHaveCount(1);
  }
});

test("a quick second Tab leaves a radio group that has nothing checked", async ({
  page,
  browserName,
  isMobile,
}) => {
  test.skip(isMobile, "keyboard behaviour is covered on desktop engines");
  // Press Tab twice with no wait between them. The old fix ran in a timer after focus, so a fast second Tab
  // landed on the next radio, in Chromium. WebKit uses Alt+Tab here, as in the tests above.
  const tab = browserName === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab";
  await open(page, "components-radio--clearing-the-value", "en");
  const first = page.locator(".msh-radio-group").nth(0);
  for (let i = 0; i < 10; i++) {
    await page.locator("#clear").focus();
    await page.keyboard.press(tab);
    await page.keyboard.press(tab);
    expect(await first.locator("input:focus").count(), `attempt ${i}`).toBe(0);
  }
});

test("input addons sit at the start edge, keep the specified heights and focus draws on the control", async ({
  page,
}) => {
  for (const [locale, startIsLeft] of [
    ["en", true],
    ["ar-SA", false],
  ] as const) {
    await open(page, "components-textinput--addons", locale);
    const control = page.locator(".msh-field__control").first();
    const box = (await control.boundingBox())!;
    const addon = (await control.locator(".msh-field__addon").first().boundingBox())!;
    const atLeft = Math.abs(addon.x - box.x) < 2;
    const atRight = Math.abs(addon.x + addon.width - (box.x + box.width)) < 2;
    expect(startIsLeft ? atLeft : atRight, locale).toBe(true);
    expect(Math.round(box.height)).toBe(40);
    // Size md is 32px.
    const md = (await page.locator('.msh-field[data-size="md"] .msh-field__control').boundingBox())!;
    expect(Math.round(md.height)).toBe(32);
    await control.locator("input").focus();
    const shadow = await control.evaluate((el) => getComputedStyle(el).boxShadow);
    expect(shadow).not.toBe("none");
    expect(await control.locator("input").evaluate((el) => getComputedStyle(el).boxShadow)).toBe("none");
    // "+966" reads plus first in both directions, and the divider stays between the addon and the value.
    const start = control.locator(".msh-field__addon").first();
    const plusIsLeft = await start.evaluate((el) => {
      const text = (el.querySelector("bdi") ?? el).firstChild!;
      const at = (i: number) => {
        const range = document.createRange();
        range.setStart(text, i);
        range.setEnd(text, i + 1);
        return range.getBoundingClientRect().left;
      };
      return at(0) < at(1);
    });
    expect(plusIsLeft, locale).toBe(true);
    const divider = await start.evaluate((el) => {
      const s = getComputedStyle(el);
      return [s.borderLeftWidth, s.borderRightWidth];
    });
    expect(divider, locale).toEqual(startIsLeft ? ["0px", "1px"] : ["1px", "0px"]);
  }
});

test("a selectable card is selected by clicking anywhere on it and by keyboard", async ({ page }) => {
  await open(page, "components-card--selectable", "en");
  const card = page.locator(".msh-card--selectable").first();
  const box = card.getByRole("checkbox");
  await expect(box).not.toBeChecked();
  // Away from the box and the title: this lands on the stretched label.
  const size = (await card.boundingBox())!;
  await card.click({ position: { x: 8, y: size.height - 8 } });
  await expect(box).toBeChecked();
  await box.focus();
  await page.keyboard.press("Space");
  await expect(box).not.toBeChecked();
  await expect(page.locator(".msh-card--selectable").nth(2).getByRole("checkbox")).toBeDisabled();
});

test("an expandable card opens its panel from the toggle, keyboard included", async ({ page }) => {
  await open(page, "components-card--expandable", "en");
  const card = page.locator(".msh-card--expandable").first();
  const toggle = card.getByRole("button", { name: "Show details" });
  const panel = card.locator(".msh-card__panel");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(panel).toBeHidden();
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(panel).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(panel).toBeHidden();
});

test("the foundations overview counts and links come from the traceability matrix", async ({
  page,
  request,
}) => {
  const matrix = JSON.parse(readFileSync("docs/compliance/dga-traceability-matrix.json", "utf8")) as {
    components: { id: string; status: string }[];
  };
  const count = (status: string) => matrix.components.filter((row) => row.status === status).length;
  await open(page, "foundations-overview--overview", "en");
  for (const status of ["Partially aligned", "Not started", "Blocked"]) {
    await expect(page.locator(`[data-status="${status}"] [data-count]`)).toHaveText(String(count(status)));
  }
  await expect(page.locator("[data-total]")).toHaveText(String(matrix.components.length));
  await expect(page.locator("[data-row]")).toHaveCount(matrix.components.length);
  // Every built row links to its Storybook page, and every link points at a page that exists.
  const links = page.locator(".sg-row__name a");
  await expect(links).toHaveCount(count("Partially aligned"));
  const index = (await (await request.get("/index.json")).json()) as { entries: Record<string, unknown> };
  const hrefs = await page
    .locator(".sg-row__name a, .sg-nav a")
    .evaluateAll((all) => all.map((a) => a.getAttribute("href")));
  expect(hrefs).toHaveLength(count("Partially aligned") + 5);
  for (const href of hrefs) {
    const id = /path=\/(?:docs|story)\/(.+)$/.exec(href ?? "")?.[1];
    expect(id && id in index.entries, `${href} is not a Storybook page`).toBe(true);
  }
});

test("the colour filter narrows the swatches and a status region reports the count", async ({ page }) => {
  await open(page, "foundations-color-system--color-system", "en");
  const status = page.getByRole("status");
  const swatches = page.locator("[data-token]");
  // The region must be on the page before the count changes, or screen readers do not announce it.
  await expect(status).toHaveText(`${await swatches.count()} colours`);
  await page.getByRole("searchbox", { name: "Filter by name or value" }).fill("green-600");
  await expect(swatches).not.toHaveCount(0);
  for (const token of await swatches.evaluateAll((all) => all.map((el) => el.getAttribute("data-token")))) {
    expect(token).toContain("green-600");
  }
  await expect(status).toHaveText(`${await swatches.count()} colours`);
  // The chip paints the variable, so the value on screen is the built token.
  await expect(page.locator('[data-token="--msh-color-green-600"] .sg-chip')).toHaveCSS(
    "background-image",
    /^linear-gradient\(rgb\(27, 131, 84\), rgb\(27, 131, 84\)\)/,
  );
});

test("the icons page lists exactly the glyphs the components draw", async ({ page }) => {
  const paths = (selector: string) =>
    page.locator(selector).evaluateAll((all) => all.map((el) => el.getAttribute("d")!));
  const drawn = new Set<string>();
  for (const story of [
    "components-alert--tones",
    "components-alert--dismiss",
    "components-card--expandable",
  ]) {
    await open(page, story, "en");
    for (const d of await paths(".msh-alert__icon path, .msh-alert__dismiss path, .msh-card__chevron path")) {
      drawn.add(d);
    }
  }
  for (const [locale, transform] of [
    ["en", "none"],
    ["ar-SA", "matrix(-1, 0, 0, 1, 0, 0)"],
  ] as const) {
    await open(page, "foundations-icons--icons", locale);
    expect(new Set(await paths('[data-glyph-source="svg"] path'))).toEqual(drawn);
    // The CSS glyphs use the components' own classes, so a renamed class would leave an empty tile.
    for (const glyph of await page.locator('[data-glyph-source="css"] .sg-glyph > span').all()) {
      await expect(glyph).not.toHaveCSS("clip-path", "none");
    }
    await expect(page.locator(".sg-glyph .msh-breadcrumbs__separator")).toHaveCSS("transform", transform);
  }
});

test("the Figma palette additions and larger shadows reach the foundations pages", async ({ page }) => {
  await open(page, "foundations-color-system--color-system", "en");
  for (const token of ["--msh-color-gold-600", "--msh-color-lavender-500", "--msh-color-alpha-black-50"]) {
    await expect(page.locator(`[data-token="${token}"]`)).toHaveCount(1);
  }
  await expect(page.locator('[data-token="--msh-color-gold-600"]')).toContainText(
    "Secondary-Gold/600-primary",
  );
  await expect(page.locator('[data-token="--msh-color-alpha-warning-10"]')).toContainText(
    "Alpha/Alpha-yellow-10",
  );
  await open(page, "foundations-elevation--elevation", "en");
  await expect(page.locator('[data-token="--msh-shadow-3xl"] .sg-box')).toHaveCSS("box-shadow", /-12px/);
});

test("dates in Arabic text keep their order (year first, drawn on the left)", async ({ page }) => {
  await open(page, "foundations-icons--icons", "ar-SA");
  // Without direction isolates an RTL paragraph draws 2026-11-08 as 08-11-2026.
  const order = await page.locator("[data-figma-note]").evaluate((note) => {
    const found: boolean[] = [];
    for (const el of note.querySelectorAll("p, li")) {
      const node = el.firstChild!;
      for (const m of node.textContent!.matchAll(/\d{4}-\d{2}-\d{2}/g)) {
        const x = (start: number, end: number) => {
          const range = document.createRange();
          range.setStart(node, start);
          range.setEnd(node, end);
          return range.getBoundingClientRect().x;
        };
        found.push(x(m.index, m.index + 4) < x(m.index + 8, m.index + 10));
      }
    }
    return found;
  });
  expect(order).toEqual([true, true, true]);
});

test("navigation header collapses below 960px into a disclosure that Escape closes", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 700 });
  await open(page, "components-navigationheader--default", "ar-SA");
  const toggle = page.locator(".msh-nav-header__toggle");
  const nav = page.locator(".msh-nav-header__nav");
  await expect(toggle).toBeVisible();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(nav).toBeHidden();
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(nav).toBeVisible();
  // The open links stack, each at least 48px tall (WCAG 2.5.8 needs 24).
  const box = await nav.locator("a").first().boundingBox();
  expect(box?.height).toBeGreaterThanOrEqual(47.5); // Firefox reports 47.99996.
  await nav.locator("a").nth(1).focus();
  await page.keyboard.press("Escape");
  await expect(nav).toBeHidden();
  await expect(toggle).toBeFocused();

  await page.setViewportSize({ width: 1280, height: 700 });
  await expect(toggle).toBeHidden();
  await expect(nav).toBeVisible();
  const current = nav.locator('[aria-current="page"]');
  await expect(current).toHaveCSS("background-color", "rgb(27, 131, 84)");
  expect((await current.boundingBox())?.height).toBe(72);
});

test("second navigation header is 40px tall and follows the tone", async ({ page }) => {
  for (const [story, background, color] of [
    ["gray", "rgb(243, 244, 246)", "rgb(56, 66, 80)"],
    ["primary", "rgb(27, 131, 84)", "rgb(255, 255, 255)"],
  ] as const) {
    await open(page, `components-secondnavigationheader--${story}`, "en");
    const strip = page.locator(".msh-second-nav");
    await expect(strip).toHaveCSS("background-color", background);
    await expect(page.locator(".msh-second-nav__link").first()).toHaveCSS("color", color);
    // Figma 40px includes the 1px divider.
    expect((await strip.boundingBox())?.height).toBe(40);
  }
});

for (const { id, dir } of locales) {
  test(`navigation drawer ${id}: slides in from the start edge, traps focus, axe and fit at 320px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    // Reduced motion shows the panel in place, so its position can be measured without racing the slide.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "components-navigationdrawer--in-modal", id);
    const trigger = page.locator(".msh-button").first();
    await trigger.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveCSS("direction", dir);
    await expect(page.locator(".msh-modal-overlay, .msh-nav-drawer-overlay")).toHaveCount(1);
    const box = (await page.locator(".msh-nav-drawer-modal").boundingBox())!;
    expect(box.width).toBeLessThanOrEqual(320);
    if (dir === "ltr") expect(Math.round(box.x)).toBe(0);
    else expect(Math.round(box.x + box.width)).toBe(320);
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press("Tab");
      expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    }
    const result = await new AxeBuilder({ page })
      .include(".msh-nav-drawer-modal")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });
}

test("navigation drawer sections expand, and the selected label keeps 4.5:1", async ({ page }) => {
  await open(page, "components-navigationdrawer--white", "en");
  const group = page.locator(".msh-nav-drawer__group");
  await expect(group).toHaveAttribute("open", "");
  await group.locator("summary").click();
  await expect(group).not.toHaveAttribute("open", "");
  await group.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(group).toHaveAttribute("open", "");
  const selected = page.locator('.msh-nav-drawer__link[aria-current="page"]');
  await expect(selected).toHaveCSS("background-color", "rgb(229, 231, 235)");
  await expect(selected).toHaveCSS("color", "rgb(22, 106, 69)");
  expect((await selected.boundingBox())?.height).toBeGreaterThanOrEqual(36);
});

for (const { id, dir } of locales) {
  for (const tone of ["white", "gray"]) {
    test(`slideout menu ${tone} ${id}: slides in from the start edge, traps focus, axe and fit at 320px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      // Reduced motion shows the panel in place, so its position can be measured without racing the slide.
      await page.emulateMedia({ reducedMotion: "reduce" });
      await open(page, `components-slideoutmenu--${tone}`, id);
      const trigger = page.locator(".msh-button").first();
      await trigger.focus();
      await page.keyboard.press("Enter");
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await expect(dialog).toHaveCSS("direction", dir);
      const box = (await page.locator(".msh-slideout").boundingBox())!;
      expect(box.width).toBeLessThanOrEqual(320);
      if (dir === "ltr") expect(Math.round(box.x)).toBe(0);
      else expect(Math.round(box.x + box.width)).toBe(320);
      for (let i = 0; i < 14; i++) {
        await page.keyboard.press("Tab");
        expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
      }
      const result = await new AxeBuilder({ page })
        .include(".msh-slideout")
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(trigger).toBeFocused();
    });
  }
}

for (const { id, dir } of locales) {
  test(`page shell ${id}: landmarks, skip link, axe and fit at 320px and 1280px`, async ({
    page,
    browserName,
  }) => {
    await open(page, "patterns-page-shell--page", id);
    await expect(page.locator("html")).toHaveAttribute("dir", dir);
    for (const width of [1280, 320]) {
      await page.setViewportSize({ width, height: 800 });
      // One banner, one main and one contentinfo; every navigation has its own label (ADR 0009).
      await expect(page.getByRole("banner")).toHaveCount(1);
      await expect(page.getByRole("main")).toHaveCount(1);
      await expect(page.getByRole("contentinfo")).toHaveCount(1);
      const labels = await page
        .getByRole("navigation")
        .evaluateAll((els) => els.map((e) => e.getAttribute("aria-label")));
      // Below 960px the main navigation is collapsed behind its menu button and leaves the accessibility tree.
      const expected = width >= 960 ? 5 : 4;
      expect(labels).toHaveLength(expected);
      expect(new Set(labels).size).toBe(expected);
      const result = await new AxeBuilder({ page })
        .include("#storybook-root")
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .withRules([
          "landmark-unique",
          "landmark-one-main",
          "landmark-no-duplicate-banner",
          "landmark-no-duplicate-contentinfo",
          "landmark-banner-is-top-level",
          "landmark-contentinfo-is-top-level",
          "landmark-main-is-top-level",
          "region",
          "page-has-heading-one",
        ])
        .analyze();
      expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    // The first Tab stop is the skip link, and activating it moves focus into main.
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.keyboard.press(browserName === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab");
    const skip = page.locator(".msh-skip-link");
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("main")).toBeFocused();
  });
}

for (const locale of locales) {
  test(`file upload ${locale.id}: native chooser, keyboard path, status words and axe`, async ({ page }) => {
    await open(page, "components-file-upload--multiple", locale.id);
    const root = page.locator(".msh-upload");
    await expect(root).toBeVisible();
    // Keyboard path: Tab reaches the button, and Space or Enter opens the native file chooser.
    const button = root.getByRole("button").first();
    // Chromium under load sometimes drops the chooser event for one Enter (seen once on mobile-chrome in CI,
    // not reproducible in 50 local runs), so the focus and key press are retried as a unit.
    let chooser!: FileChooser;
    await expect(async () => {
      await button.focus();
      await expect(button).toBeFocused();
      const pending = page.waitForEvent("filechooser", { timeout: 5000 });
      await page.keyboard.press("Enter");
      chooser = await pending;
    }).toPass({ timeout: 25000 });
    expect(chooser.isMultiple()).toBe(true);
    await chooser.setFiles([
      { name: "هوية-وطنية.pdf", mimeType: "application/pdf", buffer: Buffer.from("x") },
      { name: "virus.exe", mimeType: "application/x-msdownload", buffer: Buffer.from("x") },
    ]);
    // The pdf is listed, the exe is rejected by the client hint and announced.
    await expect(root.locator(".msh-upload__file")).toHaveCount(1);
    await expect(root.locator(".msh-upload__name bdi")).toHaveText("هوية-وطنية.pdf");
    await expect(root.locator("[role=status]")).not.toHaveText("");
    const result = await new AxeBuilder({ page })
      .include("#storybook-root")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
    // Remove: the row goes and the status region announces it.
    await root.getByRole("button", { name: /هوية-وطنية\.pdf/ }).click();
    await expect(root.locator(".msh-upload__file")).toHaveCount(0);
  });
}

for (const locale of locales) {
  test(`date picker ${locale.id}: keyboard opens the calendar, picks a day, Hijri, axe and 320px fit`, async ({
    page,
  }) => {
    await open(page, "components-date-picker--controlled", locale.id);
    const trigger = page.locator(".msh-datepicker__trigger");
    await trigger.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    // The popover is in the same direction as the page and fits the viewport.
    const popover = page.locator(".msh-datepicker__popover");
    await expect(popover).toHaveCSS("direction", locale.dir);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
    // Arrow keys move the focused day by one; Enter selects it and the value is a Gregorian string.
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Enter");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(page.getByTestId("date-value")).toHaveText(/^2026-12-(10|08)$/);
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await trigger.click();
      const box = await popover.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(-1);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width + 1);
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
    }
  });

  test(`date picker ${locale.id}: Hijri shows the same day in the Umm al-Qura calendar`, async ({ page }) => {
    await open(page, "components-date-picker--calendars", locale.id);
    const fields = page.locator(".msh-datepicker");
    const gregorian = (await fields.nth(0).locator("[data-type=year]").innerText()).trim();
    const hijri = (await fields.nth(1).locator("[data-type=year]").innerText()).trim();
    expect(gregorian).not.toBe(hijri);
    expect(Number(hijri.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))))).toBe(1448);
  });
}

for (const locale of locales) {
  test(`table ${locale.id}: scroll region, keyboard sort and selection, status words and 320px`, async ({
    page,
  }) => {
    await open(page, "components-table--sorting", locale.id);
    const sorting = page.getByTestId("sorting-table");
    // A wide table scrolls inside its own named, focusable region and never widens the page.
    await page.setViewportSize({ width: 320, height: 800 });
    const region = sorting.locator("xpath=ancestor::div[contains(@class,'msh-table-wrap')]");
    await expect(region).toHaveAttribute("tabindex", "0");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.setViewportSize({ width: 1280, height: 800 });
    const sorts = sorting.locator("th[aria-sort] .msh-table__sort");
    const amount = sorting.locator("th[aria-sort]").nth(2);
    await expect(sorting.locator("th[aria-sort=ascending]")).toHaveCount(1);
    await sorts.nth(2).focus();
    await page.keyboard.press("Enter");
    await expect(amount).toHaveAttribute("aria-sort", "ascending");
    await expect(sorting.locator("th[aria-sort=ascending]")).toHaveCount(1);
    await page.keyboard.press("Enter");
    await expect(amount).toHaveAttribute("aria-sort", "descending");

    await open(page, "components-table--selection", locale.id);
    const table = page.getByTestId("selection-table");
    const status = page.getByTestId("selection-status");
    const all = table.locator("thead input[type=checkbox]");
    await expect(all).toHaveJSProperty("indeterminate", true);
    const first = table.locator("tbody input[type=checkbox]").first();
    await first.focus();
    await page.keyboard.press("Space");
    await expect(first).toBeChecked();
    await expect(table.locator("tbody tr[data-selected]")).toHaveCount(2);
    await expect(status).toHaveText(/2/);
    await all.check();
    await expect(table.locator("tbody tr[data-selected]")).toHaveCount(4);
    await expect(all).toHaveJSProperty("indeterminate", false);
    // Forced colors keep the checked state visible.
    await page.emulateMedia({ forcedColors: "active" });
    await expect(first).toBeChecked();
  });
}

for (const locale of locales) {
  test(`notification ${locale.id}: dismiss with the keyboard keeps focus and the strip fills its container`, async ({
    page,
  }) => {
    await open(page, "components-notification--dismissible", locale.id);
    const strip = page.locator(".msh-notification");
    // The strip fills its container: it is as wide as the element around it.
    const widths = await strip.evaluate((el) => [
      el.getBoundingClientRect().width,
      el.parentElement!.getBoundingClientRect().width,
    ]);
    expect(Math.abs(widths[0]! - widths[1]!)).toBeLessThan(1);
    await page.locator(".msh-notification__dismiss").focus();
    await page.keyboard.press("Enter");
    await expect(strip).toHaveCount(0);
    await expect(page.getByTestId("closed")).toBeVisible();
    // Focus was on the removed close button, so it moves to the next focusable element.
    await expect(page.getByTestId("after")).toBeFocused();
  });
}

for (const locale of locales) {
  test(`toast ${locale.id}: a toast opens in the region, follows the page direction and closes with the keyboard`, async ({
    page,
  }) => {
    await open(page, "components-toast--types", locale.id);
    await page.locator(".msh-toast-demo button").first().click();
    const toast = page.locator(".msh-toast");
    await expect(toast).toHaveCount(1);
    const region = page.locator(".msh-toast-region");
    await expect(region).toHaveAttribute("dir", locale.dir);
    await toast.getByRole("button").first().focus();
    await page.keyboard.press("Enter");
    await expect(toast).toHaveCount(0);
  });
}

for (const locale of locales) {
  test(`rating ${locale.id}: arrow keys move the value, stars follow the page direction`, async ({
    page,
  }) => {
    await open(page, "components-rating--interactive", locale.id);
    const group = page.getByRole("radiogroup").nth(1);
    await group.getByRole("radio").first().focus();
    await page.keyboard.press("ArrowRight");
    await expect(group.getByRole("radio", { checked: true })).toHaveCount(1);
    const first = await group.locator(".msh-rating__item").first().boundingBox();
    const last = await group.locator(".msh-rating__item").last().boundingBox();
    // The first star is at the start edge: left in English, right in Arabic.
    expect(locale.dir === "rtl" ? first!.x > last!.x : first!.x < last!.x).toBe(true);
  });
}

for (const locale of locales) {
  test(`search box ${locale.id}: Enter searches, Escape clears and the clear button returns focus`, async ({
    page,
  }) => {
    await open(page, "components-search-box--default", locale.id);
    const field = page.getByRole("searchbox").first();
    await field.fill("passport");
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("result")).toContainText("passport");
    await page.keyboard.press("Escape");
    await expect(field).toHaveValue("");
    await field.fill("visa");
    await page.locator(".msh-search__button").first().click();
    await expect(field).toHaveValue("");
    await expect(field).toBeFocused();
  });
}

for (const locale of locales) {
  test(`search box suggestions ${locale.id}: typing opens the list, arrows and Enter search, Escape closes then clears`, async ({
    page,
  }) => {
    await open(page, "components-search-box--with-suggestions", locale.id);
    const box = page.getByRole("combobox");
    await box.fill("");
    await box.pressSequentially(locale.id === "en" ? "renew" : "تجديد");
    await expect(page.getByRole("option").first()).toBeVisible();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("result")).toContainText(locale.id === "en" ? "Renew" : "تجديد");
    await box.fill("");
    await box.pressSequentially(locale.id === "en" ? "renew" : "تجديد");
    await expect(page.getByRole("option").first()).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(box).toHaveAttribute("aria-expanded", "false");
    await expect(box).not.toHaveValue("");
    await page.keyboard.press("Escape");
    await expect(box).toHaveValue("");
  });
}
