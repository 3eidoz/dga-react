import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";

interface ManifestAsset {
  id: string;
  name: string;
  variant: string;
  status: "available" | "restricted" | "unavailable";
  keywords: { en: string[]; ar: string[] };
}

const manifest = JSON.parse(readFileSync("packages/assets/manifest.json", "utf8")) as {
  assets: ManifestAsset[];
};
const total = manifest.assets.length;
const restrictedCount = manifest.assets.filter((a) => a.status === "restricted").length;
const story = "assets-browser--default";

async function open(page: Page, locale = "en") {
  await page.goto(`/iframe.html?id=${story}&viewMode=story&globals=locale:${locale};a11y.manual:!true`);
  await page.locator(".asb-grid .asb-tile").first().waitFor();
}

const tiles = (page: Page) => page.locator(".asb-grid .asb-tile");
const count = (page: Page) => page.getByTestId("asb-count");

test("the grid renders one page of tiles, not the whole manifest", async ({ page }) => {
  await open(page);
  expect(await tiles(page).count()).toBeLessThanOrEqual(100);
  await expect(count(page)).toHaveText(
    `${total.toLocaleString("en")} of ${total.toLocaleString("en")} assets`,
  );
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByTestId("asb-range")).toContainText("97 to 192");
  expect(await tiles(page).count()).toBeLessThanOrEqual(100);
});

test("search narrows the results and matches Arabic keywords", async ({ page }) => {
  await open(page);
  await page.getByLabel("Search assets").fill("arrow");
  await expect(count(page)).not.toHaveText(new RegExp(`^${total.toLocaleString("en")} of`));
  const narrowed = await count(page).innerText();
  await page.getByLabel("Search assets").fill("arrow left");
  await expect(count(page)).not.toHaveText(narrowed);

  await page.getByLabel("Search assets").fill("zzzz-no-such-asset");
  await expect(page.getByText("No assets match")).toBeVisible();
  await expect(tiles(page)).toHaveCount(0);
});

test("Arabic search ignores diacritics and alef variants", async ({ page }) => {
  // The generated manifest has no Arabic keywords yet, so one is added to the first asset in transit.
  let target = "";
  await page.route("**/dga-assets/manifest.json", async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    target = body.assets[0].id;
    body.assets[0].keywords.ar = ["أَسْهُم"];
    await route.fulfill({ response, json: body });
  });
  await open(page, "ar-SA");
  await page.getByLabel("بحث في الأصول").fill("اسهم");
  await expect(page.locator(`[data-asset-id="${target}"]`)).toBeVisible();
  await expect(tiles(page)).toHaveCount(1);
});

test("filters narrow the results and reset restores them", async ({ page }) => {
  await open(page);
  await page.getByLabel("Status", { exact: true }).selectOption("restricted");
  await expect(count(page)).toHaveText(
    `${restrictedCount.toLocaleString("en")} of ${total.toLocaleString("en")} assets`,
  );
  const statuses = await tiles(page).evaluateAll((nodes) => nodes.map((n) => n.getAttribute("data-status")));
  expect(new Set(statuses)).toEqual(new Set(["restricted"]));
  await page.getByLabel("Variant").selectOption("solid");
  await expect(count(page)).not.toHaveText(new RegExp(`^${restrictedCount.toLocaleString("en")} of`));
  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(count(page)).toHaveText(
    `${total.toLocaleString("en")} of ${total.toLocaleString("en")} assets`,
  );
  await page.getByLabel("Directional").selectOption("yes");
  await expect(count(page)).not.toHaveText(new RegExp(`^${total.toLocaleString("en")} of`));
});

test("selecting a tile shows the detail panel and the variant switch works", async ({ page }) => {
  await open(page);
  await page.getByLabel("Search assets").fill("arrow-left-01");
  const stroke = manifest.assets.find((a) => a.id === "icon/stroke/arrow-left-01");
  test.skip(!stroke, "arrow-left-01 is not in the manifest");
  await page.locator('[data-asset-id="icon/stroke/arrow-left-01"]').click();
  const panel = page.getByRole("complementary");
  await expect(panel.getByRole("heading", { name: "arrow-left-01" })).toBeVisible();
  await expect(panel).toContainText("@mashrabiya-ui/assets/icons/stroke/arrow-left-01.svg");
  await expect(panel).toContainText("Figma name");
  await expect(panel).toContainText("License");
  await expect(panel).toContainText("Restrictions");
  await expect(panel.getByRole("link", { name: "Download" })).toHaveAttribute(
    "href",
    "/dga-assets/icons/stroke/arrow-left-01.svg",
  );
  await expect(panel.getByRole("button", { name: "Stroke" })).toHaveAttribute("aria-pressed", "true");
  await panel.getByRole("button", { name: "Solid" }).click();
  await expect(panel.getByRole("button", { name: "Solid" })).toHaveAttribute("aria-pressed", "true");
  await expect(panel).toContainText("icons/solid/arrow-left-01.svg");
  await expect(panel).toContainText("mirror");
});

test("copy name reports Copied in a polite status region", async ({ page, context, browserName }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]).catch(() => undefined);
  await open(page);
  const status = page.getByTestId("asb-copy-status");
  await expect(status)
    .toHaveAttribute("aria-live", "polite")
    .catch(async () => {
      await expect(status).toHaveAttribute("role", "status");
    });
  await expect(status).toHaveText("");
  const tile = page.locator('.asb-tile[data-status="available"][data-asset-id^="icon/"]').first();
  const id = await tile.getAttribute("data-asset-id");
  const name = manifest.assets.find((a) => a.id === id)!.name;
  await tile.click();
  await page.getByRole("button", { name: "Copy name" }).click();
  await expect(status).toHaveText("Copied: name");
  if (browserName === "chromium") {
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(name);
  }
  await page.getByRole("button", { name: "Copy path" }).click();
  await expect(status).toHaveText("Copied: path");
  await page.getByRole("button", { name: "Copy usage code" }).click();
  await expect(status).toHaveText("Copied: usage code");
  await page.getByRole("button", { name: "Copy SVG markup" }).click();
  await expect(status).toHaveText("Copied: SVG markup");
});

test("the copy confirmation is announced in Arabic too", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]).catch(() => undefined);
  await open(page, "ar-SA");
  await page.locator('.asb-tile[data-status="available"][data-asset-id^="icon/"]').first().click();
  await page.getByRole("button", { name: "نسخ الاسم" }).click();
  await expect(page.getByTestId("asb-copy-status")).toContainText("تم النسخ");
});

test("a restricted asset is badged and its actions follow whether the file is installed", async ({
  page,
}) => {
  test.skip(restrictedCount === 0, "the manifest has no restricted assets");
  await open(page);
  await page.getByLabel("Status", { exact: true }).selectOption("restricted");
  const tile = tiles(page).first();
  await expect(tile.locator(".asb-badge")).toHaveText(/Restricted|Not installed/);
  await tile.click();
  const panel = page.getByRole("complementary");
  await expect(panel.locator(".asb-badge").first()).toHaveText("Restricted");
  await expect(panel).not.toContainText("Checking whether the file exists");
  const notInstalled = await panel.getByText("Restricted, not installed").isVisible();
  const copy = panel.getByRole("button", { name: "Copy name" });
  if (notInstalled) {
    await expect(copy).toBeDisabled();
    await expect(panel.getByRole("button", { name: "Download" })).toBeDisabled();
    await expect(panel.getByRole("link", { name: "Download" })).toHaveCount(0);
    await expect(page.getByTestId("asb-copy-status")).toHaveText("");
  } else {
    await expect(copy).toBeEnabled();
    await expect(panel.getByRole("link", { name: "Download" })).toBeVisible();
  }
});

test("a restricted file that is missing is shown as not installed with copy and download disabled", async ({
  page,
}) => {
  test.skip(restrictedCount === 0, "the manifest has no restricted assets");
  // What a CI run or a fresh clone sees: the git-ignored restricted folder is not there.
  await page.route("**/dga-assets/restricted/**", (route) => route.fulfill({ status: 404, body: "" }));
  await open(page);
  await page.getByLabel("Status", { exact: true }).selectOption("restricted");
  const tile = tiles(page).first();
  await expect(tile.locator(".asb-badge")).toHaveText("Not installed");
  await expect(tile.locator("img")).toHaveCount(0);
  await tile.click();
  const panel = page.getByRole("complementary");
  await expect(panel.getByText("Restricted, not installed")).toBeVisible();
  for (const name of ["Copy name", "Copy path", "Copy usage code", "Download"]) {
    await expect(panel.getByRole("button", { name })).toBeDisabled();
  }
  await expect(panel.getByRole("link", { name: "Download" })).toHaveCount(0);
});

test("an asset with no file ships only lets you copy its name", async ({ page }) => {
  test.skip(!manifest.assets.some((a) => a.status === "unavailable"), "the manifest has none");
  await open(page);
  await page.getByLabel("Status", { exact: true }).selectOption("unavailable");
  await tiles(page).first().click();
  const panel = page.getByRole("complementary");
  await expect(panel.getByText("No file ships for this asset")).toBeVisible();
  await expect(panel.getByRole("button", { name: "Copy name" })).toBeEnabled();
  await expect(panel.getByRole("button", { name: "Copy path" })).toBeDisabled();
  await expect(panel.getByRole("button", { name: "Download" })).toBeDisabled();
});

test("tiles work from the keyboard", async ({ page }) => {
  await open(page);
  const first = tiles(page).first();
  await first.focus();
  await expect(first).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");
  await expect(first).toHaveAttribute("aria-pressed", "true");
  // A keyboard selection moves focus to the panel heading, which is after the whole grid in the tab order.
  await expect(page.getByRole("complementary").getByRole("heading").first()).toBeFocused();
  await page.getByRole("button", { name: "Close details" }).focus();
  await page.keyboard.press("Space");
  await expect(first).toHaveAttribute("aria-pressed", "false");
  await expect(first).toBeFocused();
});

test("a font asset gets an editable sample", async ({ page }) => {
  await page.route("**/dga-assets/manifest.json", async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    body.assets.push({
      id: "font/sample-sans",
      type: "font",
      name: "sample-sans",
      slug: "sample-sans",
      figmaName: "Sample Sans",
      figmaId: "0:0",
      category: "Fonts",
      categorySlug: "fonts",
      variant: "default",
      format: "woff2",
      width: 0,
      height: 0,
      monochrome: false,
      directional: false,
      keywords: { en: ["font"], ar: [] },
      source: { file: "test", page: "test" },
      hash: "000000000000",
      bytes: 1,
      license: "test",
      restrictions: "",
      status: "available",
      path: "fonts/sample-sans.woff2",
    });
    await route.fulfill({ response, json: body });
  });
  await open(page);
  await page.getByLabel("Search assets").fill("sample-sans");
  await tiles(page).first().click();
  const sample = page.getByRole("textbox", { name: "Font sample text" });
  await expect(sample).toHaveValue(/الخدمات/);
  await expect(sample).toHaveAttribute("dir", "rtl");
  await sample.fill("Hello");
  await expect(sample).toHaveValue("Hello");
  await page.getByRole("button", { name: "English sample" }).click();
  await expect(sample).toHaveAttribute("dir", "ltr");
});

test("a manifest that fails to load shows an error and can be retried", async ({ page }) => {
  let fail = true;
  await page.route("**/dga-assets/manifest.json", (route) =>
    fail ? route.fulfill({ status: 500, body: "no" }) : route.continue(),
  );
  await page.goto(`/iframe.html?id=${story}&viewMode=story&globals=locale:en;a11y.manual:!true`);
  await expect(page.getByRole("alert")).toHaveText("The asset list could not be loaded.");
  fail = false;
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(tiles(page).first()).toBeVisible();
});
