import { expect, test, type Page, type Route } from "@playwright/test";

const step = (page: Page) =>
  page.getByRole("link", { name: "Click the laptop to step inside" });
const dive = (page: Page) => page.getByTestId("laptop-dive");
const boot = (page: Page) => page.getByLabel("Skip boot sequence");
const home = (page: Page) => page.getByLabel("Home window");

/** There is no graphics card here, so Home would only fade into the Mac. */
const drawAnyway = (page: Page) =>
  page.addInitScript(() => {
    // Few pixels, or it takes the whole computer.
    Object.defineProperty(window, "devicePixelRatio", { value: 0.2 });
    const { getExtension } = WebGL2RenderingContext.prototype;
    WebGL2RenderingContext.prototype.getExtension = function (
      this: WebGL2RenderingContext,
      name: string,
    ) {
      return name === "WEBGL_debug_renderer_info"
        ? null
        : Reflect.apply(getExtension, this, [name]);
    } as typeof getExtension;
  });

/** Once the pointer is near, it gets ready. Drawn like this, that takes long. */
const isReady = (page: Page) =>
  page
    .locator("canvas[data-ready]")
    .waitFor({ state: "attached", timeout: 60_000 });

/** Keeps requests waiting until they are sent on. */
function holdRequests() {
  let held: (() => void)[] = [];
  const hold = async (route: Route) => {
    await new Promise<void>((resolve) => held.push(resolve));
    await route.continue();
  };
  const send = () => {
    held.forEach((release) => release());
    held = [];
  };
  return { hold, send };
}

test("the way in ends on the Mac's desktop, with no boot screen", async ({
  page,
}) => {
  await page.goto("/");
  await step(page).click();
  await expect(dive(page)).toBeVisible();
  await page.waitForURL("/mac");
  await expect(home(page)).toBeVisible();
  await expect(boot(page)).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Open chat" })).toBeVisible();

  // It only counts once: opening the Mac by itself boots it.
  await page.reload();
  await expect(boot(page)).toBeVisible();

  await page.goBack();
  await expect(step(page)).toBeVisible();
  await expect(dive(page)).toHaveCount(0);
});

test("the laptop itself opens the Mac too, from the keyboard", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Step inside the laptop" }).focus();
  await page.keyboard.press("Enter");
  await page.waitForURL("/mac");
  await expect(home(page)).toBeVisible();
});

test("less motion goes straight to the desktop", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await step(page).click();
  await page.waitForURL("/mac");
  await expect(home(page)).toBeVisible();
  await expect(boot(page)).toHaveCount(0);
  // Pictures it would never show.
  expect(
    requests.filter((url) => /laptop-(lid|closed)|desktop-parts/.test(url)),
  ).toEqual([]);
});

test("someone who picked the light theme stays in the light", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("portfolio-theme", "light"));
  await step(page).click();
  const LIGHT = /rgb\(232, 244, 252\)/;
  await page.waitForURL("/mac");
  await expect(page.locator("body")).toHaveCSS("background-image", LIGHT);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(home(page)).toBeVisible();
});

test("Home comes back when the Mac can't be reached", async ({ page }) => {
  await page.clock.install();
  await page.route("**/mac", (route) =>
    route.request().isNavigationRequest()
      ? route.fulfill({ status: 204 })
      : route.continue(),
  );
  await page.goto("/");
  await step(page).click();
  await expect(dive(page)).toBeVisible();
  const note = () => page.evaluate(() => sessionStorage.getItem("from-laptop"));
  await expect.poll(note).not.toBeNull();
  await page.clock.fastForward(21_000);
  await expect(dive(page)).toHaveCount(0);
  await expect(page).toHaveURL("/");
  // The page is back where it was, and works.
  await expect(page.locator("main")).toHaveCSS("transform", "none");
  await expect(page.locator("main")).toHaveCSS("opacity", "1");
  await expect(step(page)).toBeInViewport();
});

test("a visit through the laptop that never arrived is forgotten", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() =>
    sessionStorage.setItem("from-laptop", String(Date.now() - 60_000)),
  );
  await page.goto("/mac");
  await expect(boot(page)).toBeVisible();
});

test("the Mac still opens when the way in can't be drawn", async ({ page }) => {
  // Its picture never comes.
  await page.route("**/laptop-locked.webp", () => {});
  await page.goto("/");
  await step(page).click();
  await page.waitForURL("/mac");
  await expect(home(page)).toBeVisible();
});

test("the way in is drawn from the laptop on the page, and can be undone", async ({
  page,
}) => {
  test.slow();
  await drawAnyway(page);
  await page.route("**/mac", (route) =>
    route.request().isNavigationRequest()
      ? route.fulfill({ status: 204 })
      : route.continue(),
  );
  await page.setViewportSize({ width: 800, height: 600 });
  await page.goto("/");
  await step(page).hover();
  await isReady(page);
  await step(page).click();
  const canvas = page.locator("canvas[data-testid='laptop-dive']");
  await expect(canvas).toBeVisible();
  // The page slides past, and is out of the way once the screen is close.
  await expect(page.locator("main")).toBeHidden({ timeout: 30_000 });
  const note = () => page.evaluate(() => sessionStorage.getItem("from-laptop"));
  await expect.poll(note, { timeout: 60_000 }).not.toBeNull();

  // As when the browser brings the page back from its cache.
  await page.evaluate(() =>
    window.dispatchEvent(
      new PageTransitionEvent("pageshow", { persisted: true }),
    ),
  );
  await expect(canvas).toHaveCount(0);
  await expect(page.locator("main")).toHaveCSS("opacity", "1");
  await expect(step(page)).toBeInViewport();
});

test("the laptop is locked at first, and later shows the desktop it opens on", async ({
  page,
}) => {
  const locked = page.locator(".laptop-lock");
  const desktop = (theme: string) => page.locator(`.laptop-again-${theme}`);
  await page.goto("/");
  await expect(locked).toBeVisible();
  await expect(desktop("dark")).toBeHidden();

  await step(page).click();
  await page.waitForURL("/mac");
  await expect(home(page)).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => sessionStorage.getItem("mac-layout")))
    .toContain("window-home");
  await page.locator(".exit-button").click();
  await page.waitForURL("/");
  await expect(desktop("dark")).toBeVisible();
  await expect(locked).toBeHidden();

  // The windows open where the picture had them.
  const { parts } = await page.evaluate(() =>
    JSON.parse(sessionStorage.getItem("mac-layout") ?? "{}"),
  );
  const window = parts.find((p: { name: string }) => p.name === "window-home");
  await step(page).click();
  await page.waitForURL("/mac");
  await expect(home(page)).toBeVisible();
  // Once it has opened, that is.
  await expect
    .poll(async () => {
      const box = (await home(page).boundingBox())!;
      return Math.abs(box.x - window.x) + Math.abs(box.y - window.y);
    })
    .toBeLessThan(1);

  // In the light theme it shows the light desktop.
  await page.evaluate(() => localStorage.setItem("portfolio-theme", "light"));
  await page.goto("/");
  await expect(desktop("light")).toBeVisible();
  await expect(desktop("dark")).toBeHidden();
});

test("someone who comes back lands on the desktop the laptop showed", async ({
  page,
}) => {
  test.slow();
  await drawAnyway(page);
  await page.addInitScript(() => {
    document.addEventListener("DOMContentLoaded", () => {
      const { dataset, style } = document.documentElement;
      const picture = style.getPropertyValue("--arrival-desktop");
      Object.assign(window, { start: [dataset.desktop, picture.slice(0, 16)] });
    });
  });
  await page.setViewportSize({ width: 1000, height: 640 });
  await page.goto("/mac");
  await boot(page).click();
  const layout = () =>
    page.evaluate(() => sessionStorage.getItem("mac-layout") ?? "");
  await expect.poll(layout).toContain("window-home");
  await page.locator(".exit-button").click();
  await page.waitForURL("/");

  // What changes by the day comes along as it was, like the calendar.
  const parts: { name: string; contents: { text?: string }[] }[] = JSON.parse(
    await layout(),
  ).parts;
  const calendar = parts.find(({ name }) => name === "calendar");
  const month = new Date().toLocaleDateString("en-US", { month: "long" });
  expect(calendar?.contents.map(({ text }) => text)).toContain(
    month.toUpperCase(),
  );

  await step(page).hover();
  await isReady(page);
  await step(page).click();
  await page.waitForURL("/mac", { timeout: 60_000 });
  await expect(home(page)).toBeVisible();
  expect(await page.evaluate(() => Reflect.get(window, "start"))).toEqual([
    "ready",
    expect.stringMatching(/^url\("data:image/),
  ]);
  // Then it is a desktop like any other.
  await expect(page.locator("html")).not.toHaveAttribute("data-desktop");
});

test("the lid waits for its pictures, and opens without them", async ({
  page,
}) => {
  const lid = page.locator(".laptop-lid");
  const isShown = (selector: string) =>
    page.locator(selector).evaluate((el) => getComputedStyle(el).opacity);
  const { hold, send } = holdRequests();
  await page.route("**/laptop-lid.webp", hold);
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2000);
  const closed = page.locator(".laptop-closed");
  await expect(closed).toBeVisible();
  await expect(closed).toHaveJSProperty("complete", true);
  await expect(closed).not.toHaveJSProperty("naturalWidth", 0);
  expect(await isShown(".laptop-lid")).toBe("1");
  await expect(lid).toHaveCSS("object-position", /^0(px|%) 0(px|%)$/);
  send();
  await expect(closed).toHaveCount(0);
  await expect(lid).toHaveCSS("object-position", /^100% 0(px|%)$/);
  await expect.poll(() => isShown(".laptop-open")).toBe("1");

  await page.unroute("**/laptop-lid.webp");
  await page.route("**/laptop-lid.webp", (route) => route.abort());
  await page.goto("/");
  await expect(lid).toHaveCount(0);
  await expect.poll(() => isShown("img[src*='laptop-locked.webp']")).toBe("1");
});

test("the laptop stays closed until the open one is there", async ({
  page,
}) => {
  const { hold, send } = holdRequests();
  await page.route(/laptop-locked\.webp/, hold);
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(5000);
  const closed = page.locator(".laptop-closed");
  await expect(closed).toBeVisible();
  send();
  await expect(closed).toHaveCount(0);
});

test("Home loads nothing of the Mac until someone goes near the laptop", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  // The Mac's scripts and styles have names that say nothing, so ask its page.
  const filesOf = async (path: string) => {
    const html = await (await page.request.get(path)).text();
    return html.match(/\/_next\/static\/[^"\\]+\.(js|css)/g) ?? [];
  };
  const shared = new Set(await filesOf("/"));
  const macOnly = (await filesOf("/mac")).filter((file) => !shared.has(file));
  expect(macOnly.length).toBeGreaterThan(1);
  const forTheMac = () =>
    requests.filter(
      (url) =>
        /\/mac(\/|$|\?)|desktop-parts/.test(url) ||
        macOnly.some((file) => url.endsWith(file)),
    );
  expect(forTheMac()).toEqual([]);

  await step(page).hover();
  await expect
    .poll(() => forTheMac().length)
    .toBeGreaterThan(new Set(macOnly).size);
});

test("on a phone the laptop only shows a message", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await step(page).click();
  const dialog = page.getByRole("dialog", { name: "Open this on a computer" });
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL("/");
  await expect(dive(page)).toHaveCount(0);
  await dialog.getByRole("button", { name: "Got it" }).click();
  await expect(dialog).toBeHidden();

  await step(page).click();
  await page.mouse.click(10, 10);
  await expect(dialog).toBeHidden();
});
