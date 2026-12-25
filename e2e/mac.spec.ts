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

test("a window goes where it is dragged, and takes the size it is pulled to", async ({
  page,
}) => {
  await openMac(page);
  const home = appWindow(page, "Home");
  const bounds = async () => (await home.boundingBox())!;
  const drag = async (x: number, y: number, dx: number, dy: number) => {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + dx, y + dy, { steps: 6 });
    const during = await bounds();
    await page.mouse.up();
    expect(await bounds()).toEqual(during);
    return during;
  };

  const before = await bounds();
  const { x, y, width, height } = before;
  const moved = await drag(x + width / 2, y + 14, -40, 30);
  expect(moved).toEqual({ x: x - 40, y: y + 30, width, height });

  const corner = [moved.x + width - 5, moved.y + height - 5] as const;
  const resized = await drag(...corner, 24, 16);
  expect(resized).toEqual({
    ...moved,
    width: width + 24,
    height: height + 16,
  });

  // It stops at the menu bar, and remembers where it was.
  const top = await drag(moved.x + width / 2, moved.y + 14, 0, -moved.y);
  expect(top.y).toBe(28);
  await button(page, "Maximize Home").click();
  await expect.poll(async () => (await bounds()).width).toBe(1280);
  await button(page, "Restore Home").click();
  await expect.poll(bounds).toEqual(top);
});

test("a window minimized while it is dragged still goes to its icon", async ({
  page,
}) => {
  await openMac(page);
  const home = appWindow(page, "Home");
  const icon = (await button(
    page.getByLabel("Dock"),
    "Open Home",
  ).boundingBox())!;
  const { x, y, width } = (await home.boundingBox())!;
  await page.mouse.move(x + width / 2, y + 14);
  await page.mouse.down();
  await page.mouse.move(x + width / 2 + 200, y + 60, { steps: 5 });
  await page.keyboard.press("ControlOrMeta+m");
  await expect(home).toBeHidden();
  const end = (await home.boundingBox())!;
  await page.mouse.up();
  const middle = icon.x + icon.width / 2;
  expect(end.x).toBeLessThan(middle);
  expect(end.x + end.width).toBeGreaterThan(middle);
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
  await expect(calculator.locator(".app-content")).toBeFocused();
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

const terminal = async (page: Page, line: string) => {
  await button(page.getByLabel("Dock"), "Open Terminal").click();
  const input = appWindow(page, "Terminal").getByRole("textbox");
  await input.fill(line);
  await input.press("Enter");
};

test("Nudge goes through a whole ride and sends its alerts", async ({
  page,
}) => {
  await openMac(page);
  await button(page.getByLabel("Dock"), "Open Projects").click();
  await expect(button(page, "Open Nudge")).toHaveCount(0);
  await button(appWindow(page, "Projects"), "Nudge").dblclick();
  const phone = appWindow(page, "Nudge");
  // It is in the dock only while it is open.
  await expect(button(page, "Open Nudge")).toBeVisible();

  for (const name of [
    "Bedford Av, from Grand Army Plaza",
    "Back to Nudge",
    "Bedford Av, from Grand Army Plaza",
    "Start ride",
    "I boarded the 4",
    "Ride the 4",
  ]) {
    await button(phone, name).click();
  }
  await expect(page.getByText("Next stop: 14 St-Union Sq")).toBeVisible();
  await button(phone, "OK").click();
  await expect(page.getByText("Next stop: 14 St-Union Sq")).toBeHidden();
  for (const name of ["Next stop", "OK", "I boarded the L", "OK"]) {
    await button(phone, name).click();
  }
  await expect(page.getByText("Get off now: Bedford Av")).toBeVisible();
  await button(phone, "OK").click();
  await button(phone, "Done").click();
  await expect(
    button(phone, "Bedford Av, from Grand Army Plaza"),
  ).toBeVisible();

  await button(page, "Close Nudge").click();
  await expect(button(page, "Open Nudge")).toHaveCount(0);
});

test("Docket works on its sample tasks, in a page of its own", async ({
  page,
}) => {
  await openMac(page);
  await terminal(page, "open docket");
  const docket = page.frameLocator('iframe[title="Docket"]');
  const task = docket.getByText("Portfolio").first();
  await expect(task).toBeVisible();
  await expect(appWindow(page, "Docket").getByText("Opening")).toHaveCount(0);

  // A click inside its page brings the window forward.
  await button(page.getByLabel("Dock"), "Open Terminal").click();
  const layer = (name: string) =>
    appWindow(page, name).evaluate((el) => Number(getComputedStyle(el).zIndex));
  expect(await layer("Terminal")).toBeGreaterThan(await layer("Docket"));
  await docket.locator("body").click({ position: { x: 600, y: 4 } });
  await expect
    .poll(async () => (await layer("Docket")) > (await layer("Terminal")))
    .toBe(true);

  // The Mac's shortcuts work from inside it, and so does its clipboard.
  await docket.getByRole("textbox").first().click();
  await page.keyboard.type("Nudge");
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.press("ControlOrMeta+c");
  await page.keyboard.press("ControlOrMeta+Shift+v");
  const picker = page.getByRole("dialog", { name: "Clipboard History" });
  await expect(picker.getByRole("listitem").first()).toContainText("Nudge");
  await page.keyboard.press("2");
  await expect(docket.getByRole("textbox").first()).toHaveValue(/^Next stop/);
  await page.keyboard.press("ControlOrMeta+m");
  await expect(appWindow(page, "Docket")).toBeHidden();
});

test("a clip with nowhere to go lands in TextEdit", async ({ page }) => {
  await openMac(page);
  const paper = page.getByRole("textbox", { name: "Untitled document" });
  await button(page, "Clipboard History").click();
  await page.keyboard.press("4");
  await expect(paper).toHaveValue("#F2D96B");
  await expect(paper).toBeFocused();

  await button(page, "Minimize TextEdit").click();
  await expect(appWindow(page, "TextEdit")).toBeHidden();
  await button(page, "Clipboard History").click();
  await page.keyboard.press("4");
  await expect(paper).toBeVisible();
  await expect(paper).toHaveValue("#F2D96B#F2D96B");

  // TextEdit is in front, but the last field is gone with the chat.
  await button(page, "Open chat").click();
  await page
    .getByRole("textbox", { name: "Ask about Brian's work" })
    .fill("Hi");
  await page
    .getByRole("button", { name: /^Close( chat)?$/ })
    .last()
    .click();
  await expect(
    page.getByRole("textbox", { name: "Ask about Brian's work" }),
  ).toHaveCount(0);
  await button(page, "Clipboard History").click();
  await page.keyboard.press("4");
  await expect(paper).toHaveValue("#F2D96B#F2D96B#F2D96B");

  await button(page, "Clipboard History").click();
  await button(page, "Close").focus();
  await page.keyboard.press("Enter");
  await expect(button(page, "Close")).toHaveCount(0);
  await expect(paper).toHaveValue("#F2D96B#F2D96B#F2D96B");
});

test("an answer still arrives after the chat is closed", async ({ page }) => {
  let answer = () => {};
  await page.route("**/api/chat", async (route) => {
    await new Promise<void>((resolve) => (answer = resolve));
    await route.fulfill({ json: { message: "A subway app." } });
  });
  await openMac(page);
  await button(page, "Open chat").click();
  await button(page, "What is Nudge?").click();
  await expect(page.getByText("Thinking...")).toBeVisible();
  await page
    .getByRole("button", { name: /^Close( chat)?$/ })
    .last()
    .click();
  await expect(page.getByText("Thinking...")).toHaveCount(0);
  answer();
  await button(page, "Open chat").click();
  await expect(page.getByText("A subway app.")).toBeVisible();
});

test("the Clipboard Manager keeps what is copied and pastes it", async ({
  page,
}) => {
  await openMac(page);
  await terminal(page, "open clipboard");
  const picker = page.getByRole("dialog", { name: "Clipboard History" });
  const paper = page.getByRole("textbox", { name: "Untitled document" });
  await expect(picker).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Enter");
  await expect(picker).toHaveCount(0);
  await expect(paper).toBeFocused();
  await expect(paper).toHaveValue(/^func nextStop/);

  await paper.fill("copied here");
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.press("ControlOrMeta+c");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ControlOrMeta+Shift+v");
  await expect(picker.getByRole("listitem").first()).toContainText(
    "copied here",
  );
  await page.keyboard.press("1");
  await expect(paper).toHaveValue("copied herecopied here");

  await button(page, "Clipboard History").click();
  await page.keyboard.press("Escape");
  await expect(picker).toHaveCount(0);
  await expect(paper).toBeFocused();
});

test("the rat's viewer plays its videos and turns its skeleton", async ({
  page,
}) => {
  await openMac(page);
  await terminal(page, "open rat");
  const viewer = appWindow(page, "3D Rat Tracking");
  await expect(button(viewer, "Previous")).toBeDisabled();
  await button(viewer, "Next").click();
  const videos = viewer.locator("video");
  const time = (index: number) =>
    videos.nth(index).evaluate((el) => (el as HTMLVideoElement).currentTime);
  await expect.poll(() => time(0)).toBeGreaterThan(0.2);
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => time(1)).toBeGreaterThan(10.2);
  expect(
    await videos.first().evaluate((el) => (el as HTMLVideoElement).paused),
  ).toBe(true);

  await button(viewer, "5 of 6").click();
  const canvas = viewer.locator("canvas");
  const drawn = () =>
    canvas.evaluate((el) => (el as HTMLCanvasElement).toDataURL());
  const before = await drawn();
  await expect.poll(drawn).not.toBe(before);
  await page.keyboard.press("ArrowRight");
  await expect(button(viewer, "Next")).toBeDisabled();
});

test("the brain scan goes through its slices", async ({ page }) => {
  await openMac(page);
  await terminal(page, "open brain");
  const viewer = appWindow(page, "Brain Signal and Aging");
  const slice = viewer.getByRole("slider", { name: "Slice" });
  await expect(slice).toHaveValue("11");
  const box = (await viewer
    .getByRole("img", { name: "A slice of a brain scan" })
    .boundingBox())!;
  await page.mouse.move(box.x + 100, box.y + 100);
  await page.mouse.down();
  await page.mouse.move(box.x + 190, box.y + 100, { steps: 5 });
  await page.mouse.up();
  await expect(slice).toHaveValue("16");
  await slice.press("ArrowRight");
  await expect(slice).toHaveValue("17");
  await expect(button(viewer, "Previous")).toBeDisabled();
});

for (const [name, size] of [
  ["a phone", { width: 390, height: 844 }],
  ["a phone on its side", { width: 844, height: 390 }],
] as const) {
  test.describe(`on ${name}`, () => {
    test.use({ viewport: size, hasTouch: true, isMobile: true });

    test("the Mac only says to use a computer", async ({ page }) => {
      await page.goto("/mac");
      await expect(
        page.getByRole("heading", { name: "Open this on a computer" }),
      ).toBeVisible();
      await expect(page.getByLabel("Skip boot sequence")).toHaveCount(0);
      await page.getByRole("link", { name: "Back to Home" }).click();
      await expect(page).toHaveURL("/");
    });
  });
}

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

test("everything in the Trash opens", async ({ page }) => {
  await openMac(page);
  await button(page.getByLabel("Dock", { exact: true }), "Open Trash").click();
  const trash = appWindow(page, "Trash");
  const rows = trash.getByRole("listitem");
  const checkFiles = async () => {
    for (const row of await rows.all()) {
      const name = (await row.innerText()).split("\n")[0];
      await row.getByRole("button").click();
      const file = trash.getByRole("region", { name });
      if ((await file.count()) === 0) {
        await checkFiles();
        await button(trash, "Back").click();
        continue;
      }
      const picture = file.getByRole("img");
      if (await picture.count()) {
        await expect(picture).not.toHaveJSProperty("naturalWidth", 0);
      } else {
        await expect(file.locator("pre")).not.toBeEmpty();
      }
      await button(file, "Close preview").click();
    }
  };
  await checkFiles();
});

test("two more ways lead back to the website, in the corner and in Home", async ({
  page,
}) => {
  const inCorner = page.locator(".exit-button");
  await openMac(page);
  // Out of the way while a window fills the screen, like the dock.
  await button(page, "Maximize Home").click();
  await expect(inCorner).toHaveCSS("opacity", "0");
  await button(page, "Restore Home").click();
  await expect(inCorner).toHaveCSS("opacity", "1");
  await inCorner.click();
  await expect(page).toHaveURL("/");

  await openMac(page);
  await appWindow(page, "Home")
    .getByRole("link", { name: "Back to website" })
    .click();
  await expect(page).toHaveURL("/");
});

test("the way back never covers the dock, however many apps are in it", async ({
  page,
}) => {
  await openMac(page);
  for (const id of ["nudge", "docket", "rat", "brain", "clipboard"]) {
    await terminal(page, `open ${id}`);
    await page.keyboard.press("Escape");
  }
  for (const width of [1440, 1280, 1100, 900]) {
    await page.setViewportSize({ width, height: 800 });
    const exit = page.locator(".exit-button");
    await expect
      .poll(async () => {
        const a = (await exit.boundingBox())!;
        const b = (await page.locator(".dock").boundingBox())!;
        return a.x + a.width < b.x || a.y + a.height < b.y;
      })
      .toBe(true);
  }
});

test("Log Out leads back to the website", async ({ page }) => {
  await openMac(page);
  await button(page, "Brian Hsu").click();
  await page.getByRole("menuitem", { name: "Log Out" }).click();
  await expect(page).toHaveURL("/");
  await expect(page.locator(".menu-bar")).toHaveCount(0);
  await expect(page.locator("main .press").first()).toBeVisible();
});

test("icons start in their places, and stay where they are dragged", async ({
  page,
}) => {
  const place = async (id: string) => {
    const item = page.locator(`[data-desktop-item="${id}"]`);
    const { x, y } = (await item.boundingBox())!;
    return [Math.round(x), Math.round(y)];
  };
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  // Left behind by the site from before the redesign.
  await page.evaluate(() => {
    localStorage.setItem(
      "portfolio:folder-positions",
      JSON.stringify({ academics: { x: 240, y: 420 } }),
    );
    localStorage.setItem(
      "portfolio:desktop-icon-positions",
      JSON.stringify({ trash: { x: 1200, y: 40 } }),
    );
  });
  await openMac(page);
  await expect.poll(() => place("academics")).toEqual([28, 55]);
  expect(await place("trash")).toEqual([22, 542]);

  await page.mouse.move(60, 80);
  await page.mouse.down();
  await page.mouse.move(460, 680, { steps: 6 });
  await page.mouse.up();
  // Under the pointer an icon is a little larger.
  await page.mouse.move(900, 300);
  await expect.poll(() => place("academics")).toEqual([428, 655]);

  // On a shorter screen it stays, and the others close up as they always do.
  await page.setViewportSize({ width: 1440, height: 740 });
  await openMac(page);
  await expect.poll(() => place("academics")).toEqual([428, 655]);
  expect((await place("calculator"))[1]).toBeLessThan(643);
});
