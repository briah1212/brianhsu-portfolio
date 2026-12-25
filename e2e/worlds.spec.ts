import { expect, test, type Page } from "@playwright/test";

const fontOf = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((el) => getComputedStyle(el).fontFamily);

/** Text of every stylesheet the page has loaded. */
const stylesheets = (page: Page) =>
  page.evaluate(() =>
    [...document.styleSheets]
      .flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText))
      .join("\n"),
  );

test("the website and the Mac never load each other's styles", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await fontOf(page, "h1")).toContain("Space Grotesk");
  expect(await fontOf(page, "body")).toContain("Inter");
  let css = await stylesheets(page);
  expect(css).toContain(".press");
  expect(css).not.toContain(".menu-bar");

  await page.goto("/mac");
  await expect(page.locator(".menu-bar")).toBeVisible({ timeout: 15_000 });
  expect(await fontOf(page, "body")).toContain("Geist");
  expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).toBe("hidden");
  css = await stylesheets(page);
  expect(css).toContain(".menu-bar");
  expect(css).not.toContain(".press");
});

test("a button sinks onto its shadow", async ({ page }) => {
  await page.goto("/");
  const button = page.locator("main .press").first();
  const shadow = () => button.evaluate((el) => getComputedStyle(el).boxShadow);
  await expect.poll(shadow).toContain("0px 5px 0px");
  await button.hover();
  await expect.poll(shadow).toContain("0px 3px 0px");
  await page.mouse.down();
  await expect.poll(shadow).toContain("0px 0px 0px 0px");
});
