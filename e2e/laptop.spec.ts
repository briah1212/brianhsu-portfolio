import { expect, test, type Page, type Route } from "@playwright/test";

const step = (page: Page) =>
  page.getByRole("link", { name: "Click the laptop to step inside" });
const zoom = (page: Page) => page.getByTestId("laptop-zoom");
const boot = (page: Page) => page.getByLabel("Skip boot sequence");
const home = (page: Page) => page.getByLabel("Home window");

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

test("the zoom ends on the Mac's desktop, with no boot screen", async ({
  page,
}) => {
  await page.goto("/");
  await step(page).click();
  await expect(zoom(page)).toBeVisible();
  await page.waitForURL("/mac");
  await expect(home(page)).toBeVisible();
  await expect(boot(page)).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Open chat" })).toBeVisible();

  // It only counts once: opening the Mac by itself boots it.
  await page.reload();
  await expect(boot(page)).toBeVisible();

  await page.goBack();
  await expect(step(page)).toBeVisible();
  await expect(zoom(page)).toHaveCount(0);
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
    requests.filter((url) => /laptop-(front|lid|closed)/.test(url)),
  ).toEqual([]);
});

test("someone who picked the light theme stays in the light", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("portfolio-theme", "light"));
  await step(page).click();
  const LIGHT = /rgb\(232, 244, 252\)/;
  await expect(zoom(page).locator("> div").last()).toHaveCSS(
    "background-image",
    LIGHT,
  );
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
  await expect(zoom(page)).toBeVisible();
  const note = () => page.evaluate(() => sessionStorage.getItem("from-laptop"));
  await expect.poll(note).not.toBeNull();
  await page.clock.fastForward(21_000);
  await expect(zoom(page)).toHaveCount(0);
  await expect(page).toHaveURL("/");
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

test("the zoom still ends when its picture never arrives", async ({ page }) => {
  await page.route("**/laptop-front.webp", () => {});
  await page.goto("/");
  await step(page).click();
  await page.waitForURL("/mac");
  await expect(home(page)).toBeVisible();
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
  await expect.poll(() => isShown("img[src*='laptop.webp']")).toBe("1");
});

test("the laptop stays closed until the open one is there", async ({
  page,
}) => {
  const { hold, send } = holdRequests();
  await page.route(/laptop\.webp/, hold);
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
        /\/mac(\/|$|\?)|laptop-front/.test(url) ||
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
  await expect(zoom(page)).toHaveCount(0);
  await dialog.getByRole("button", { name: "Got it" }).click();
  await expect(dialog).toBeHidden();

  await step(page).click();
  await page.mouse.click(10, 10);
  await expect(dialog).toBeHidden();
});
