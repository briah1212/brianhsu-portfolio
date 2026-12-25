import { expect, test, type Locator, type Page } from "@playwright/test";

/** Finds a minimized window too. */
const appWindow = (page: Page, name: string) =>
  page.getByLabel(`${name} window`, { exact: true });
const button = (place: Page | Locator, name: string) =>
  place.getByRole("button", { name, exact: true });

/** How wide it is drawn, next to how wide it is laid out. */
const drawnScale = (page: Page, name: string) =>
  appWindow(page, name).evaluate(
    (el) => el.getBoundingClientRect().width / (el as HTMLElement).offsetWidth,
  );

/** Watches a window that is about to open, for half a second, and gives the
 * smallest it was drawn. */
async function smallestScale(
  page: Page,
  name: string,
  open: () => Promise<void>,
) {
  const watcher = await page.evaluateHandle((label) => {
    let smallest = Infinity;
    const done = new Promise<number>((resolve) => {
      let end = Infinity;
      const look = () => {
        const el = document.querySelector<HTMLElement>(
          `[aria-label="${label} window"]`,
        );
        if (el) {
          end = Math.min(end, performance.now() + 500);
          smallest = Math.min(
            smallest,
            el.getBoundingClientRect().width / el.offsetWidth,
          );
        }
        if (performance.now() > end) resolve(smallest);
        else requestAnimationFrame(look);
      };
      look();
    });
    return { done };
  }, name);
  await open();
  return watcher.evaluate(({ done }) => done);
}

async function openMac(page: Page) {
  // No outside sources in a test run.
  await page.route("**/api/widgets", (route) =>
    route.fulfill({ json: { weather: null, markets: null } }),
  );
  await page.goto("/mac");
  await button(page, "Skip boot sequence").click();
  await expect(appWindow(page, "Home")).toBeVisible();
  await expect.poll(() => drawnScale(page, "Home")).toBe(1);
}

test("a window grows out of its dock icon and shrinks back into it", async ({
  page,
}) => {
  await openMac(page);
  const icon = (await button(page, "Open Contact").boundingBox())!;

  const smallest = await smallestScale(page, "Contact", () =>
    button(page, "Open Contact").click(),
  );
  expect(smallest).toBeLessThan(0.5);
  await expect.poll(() => drawnScale(page, "Contact")).toBe(1);

  await button(page, "Minimize Contact").click();
  await expect(appWindow(page, "Contact")).toBeHidden();
  const shrunk = await appWindow(page, "Contact").evaluate((el) => {
    const { left, top, width, height } = el.getBoundingClientRect();
    return { x: left + width / 2, y: top + height / 2, width };
  });
  expect(shrunk.width).toBeLessThan(60);
  expect(Math.abs(shrunk.x - icon.x - icon.width / 2)).toBeLessThan(40);
  expect(shrunk.y).toBeGreaterThan(icon.y - 20);

  await button(page, "Open Contact").click();
  await expect(appWindow(page, "Contact")).toBeVisible();
});

test("a window maximizes, comes back to its size and closes", async ({
  page,
}) => {
  await openMac(page);
  const width = () =>
    appWindow(page, "Home").evaluate((el) => (el as HTMLElement).offsetWidth);
  const before = await width();

  await button(page, "Maximize Home").click();
  await expect.poll(width).toBe(page.viewportSize()!.width);
  await button(page, "Restore Home").click();
  await expect.poll(width).toBe(before);
  await button(page, "Close Home").click();
  await expect(appWindow(page, "Home")).toHaveCount(0);
});

test("a minimized folder window comes back from the dock", async ({ page }) => {
  await openMac(page);
  await button(page, "Academics").dblclick();
  await expect(appWindow(page, "Academics")).toBeVisible();
  await button(page, "Minimize Academics").click();
  await expect(appWindow(page, "Academics")).toBeHidden();

  await button(page.getByLabel("Dock"), "Open Projects").click();
  await expect(appWindow(page, "Academics")).toBeVisible();
  await expect(appWindow(page, "Projects")).toHaveCount(0);
});

test("the calculator only takes keys while it is in front", async ({
  page,
}) => {
  await openMac(page);
  await button(page, "Open Calculator").click();
  const calculator = appWindow(page, "Calculator");
  await page.keyboard.type("12+30");
  await page.keyboard.press("Enter");
  await expect(calculator.getByText("42", { exact: true })).toBeVisible();

  await button(page, "Minimize Calculator").click();
  await button(page, "Open Terminal").click();
  const line = appWindow(page, "Terminal").getByRole("textbox");
  await line.fill("echo 7");
  await line.press("Enter");
  await expect(
    appWindow(page, "Terminal").getByText("7", { exact: true }),
  ).toBeVisible();

  await button(page, "Open Calculator").click();
  await expect(calculator.getByText("42", { exact: true })).toBeVisible();
  await expect(calculator.locator(".app-content")).toBeFocused();
  await page.keyboard.type("5");
  await expect(calculator.locator(".text-4xl")).toHaveText("5");
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("windows appear and leave without growing or shrinking", async ({
    page,
  }) => {
    await openMac(page);
    const smallest = await smallestScale(page, "Contact", () =>
      button(page, "Open Contact").click(),
    );
    expect(smallest).toBe(1);

    await button(page, "Maximize Contact").click();
    await button(page, "Restore Contact").click();
    await button(page, "Minimize Contact").click();
    await expect(appWindow(page, "Contact")).toBeHidden();
  });
});

test("Log Out leads back to the website", async ({ page }) => {
  await openMac(page);
  await button(page, "Brian Hsu").click();
  await page.getByRole("menuitem", { name: "Log Out" }).click();
  await expect(page).toHaveURL("/");
  await expect(page.locator(".menu-bar")).toHaveCount(0);
  await expect(page.locator("main .press").first()).toBeVisible();
});
