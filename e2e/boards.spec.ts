import { expect, type Page, test } from "@playwright/test";
import { BOARDS } from "../src/content/boards";
import { PROJECTS } from "../src/content/projects";

const BOARD = PROJECTS.find(({ slug }) => slug in BOARDS)!;
const SECTIONS = BOARDS[BOARD.slug].rows.flatMap((row) => row.frames).length;

/** Where the board is on screen: its left, top and scale. */
const view = (page: Page) =>
  page.evaluate(() => {
    const world = document.querySelector("[data-board] > div")!;
    const { a, e, f } = new DOMMatrix(getComputedStyle(world).transform);
    return { x: e, y: f, scale: a };
  });

/** Waits until the board has not moved for a quarter of a second. */
async function settled(page: Page) {
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        const world =
          document.querySelector<HTMLElement>("[data-board] > div")!;
        let last = "";
        let since = 0;
        const check = (now: number) => {
          if (world.style.transform !== last) {
            last = world.style.transform;
            since = now;
          }
          if (now - since > 250) resolve();
          else requestAnimationFrame(check);
        };
        requestAnimationFrame(check);
      }),
  );
  return view(page);
}

const openButton = (page: Page) =>
  page.getByRole("button", { name: /^Open the board for .*, full screen$/ });

async function openBoard(page: Page) {
  await page.goto(`/projects/${BOARD.slug}`);
  await openButton(page).click();
  await expect(page.getByRole("button", { name: "Close" })).toBeFocused();
  return settled(page);
}

for (const slug of Object.keys(BOARDS)) {
  test(`${slug}: all text fits its box and nothing touches`, async ({
    page,
  }) => {
    await page.goto(`/projects/${slug}`);
    await page.evaluate(() => document.fonts.ready);
    const problems = await page.evaluate(() => {
      const GAP = 18;
      const EDGE = 50;
      const found: string[] = [];
      for (const frame of document.querySelectorAll<HTMLElement>(
        "[data-board-frame]",
      )) {
        const items = [
          ...frame.querySelectorAll<HTMLElement>("[data-board-item]"),
        ].map((element) => ({
          element,
          kind: element.dataset.boardItem,
          name: `${frame.getAttribute("aria-label")}: ${(
            element.textContent ||
            element.getAttribute("alt") ||
            "shape"
          ).slice(0, 40)}`,
          left: element.offsetLeft,
          top: element.offsetTop,
          right: element.offsetLeft + element.offsetWidth,
          bottom: element.offsetTop + element.offsetHeight,
        }));
        const title = frame.querySelector<HTMLElement>("[data-go-to-frame]")!;
        if (title.offsetWidth > frame.offsetWidth) {
          found.push(`title too long: ${title.textContent}`);
        }
        items.forEach((a, index) => {
          const phone = a.kind === "art" && a.element.firstElementChild;
          if (phone && phone.scrollHeight > phone.clientHeight + 1) {
            found.push(`cut off: ${a.element.getAttribute("aria-label")}`);
          }
          // Text with no box grows with its words, so only its width can break.
          if (
            (a.kind !== "text" &&
              a.element.scrollHeight > a.element.clientHeight + 1) ||
            a.element.scrollWidth > a.element.clientWidth + 1
          ) {
            found.push(`overflows: ${a.name}`);
          }
          if (a.bottom > frame.offsetHeight - EDGE) {
            found.push(`too low: ${a.name}`);
          }
          if (a.kind !== "text") return;
          for (const b of items) {
            if (b === a || b.kind === "band" || b.kind === "bar") continue;
            if (b.kind === "text" && items.indexOf(b) < index) continue;
            const gap = b.kind === "text" ? 0 : GAP - 8;
            if (
              a.left < b.right &&
              b.left < a.right &&
              a.top < b.bottom + gap &&
              b.top < a.bottom + gap
            ) {
              found.push(`touches: ${a.name} / ${b.name}`);
            }
          }
        });
      }
      const frames = [...document.querySelectorAll("[data-board-frame]")];
      for (const link of document.querySelectorAll("[data-board-link]")) {
        const a = link.getBoundingClientRect();
        for (const frame of frames) {
          for (const part of [frame, frame.firstElementChild!]) {
            const b = part.getBoundingClientRect();
            if (
              a.left < b.right &&
              b.left < a.right &&
              a.top < b.bottom &&
              b.top < a.bottom
            ) {
              found.push(`link on a frame: ${link.textContent}`);
            }
          }
        }
      }
      for (const path of document.querySelectorAll<SVGPathElement>(
        "svg.board-links path",
      )) {
        const toScreen = path.getScreenCTM()!;
        for (let at = 0; at <= path.getTotalLength(); at += 10) {
          const { x, y } = path.getPointAtLength(at).matrixTransform(toScreen);
          for (const title of document.querySelectorAll("[data-go-to-frame]")) {
            const box = title.getBoundingClientRect();
            if (
              x > box.left &&
              x < box.right &&
              y > box.top &&
              y < box.bottom &&
              !found.includes(`arrow over: ${title.textContent}`)
            ) {
              found.push(`arrow over: ${title.textContent}`);
            }
          }
        }
      }
      return found;
    });
    expect(problems).toEqual([]);
  });
}

for (const width of [1440, 800, 390]) {
  test(`the board is in place before any script runs, at ${width} wide`, async ({
    browser,
  }) => {
    const [plain, scripted] = await Promise.all(
      [false, true].map(async (javaScriptEnabled) => {
        const context = await browser.newContext({
          javaScriptEnabled,
          viewport: { width, height: 900 },
        });
        const page = await context.newPage();
        await page.goto(`/projects/${BOARD.slug}`);
        const frame = page.locator('[data-board-frame="1"]');
        if (javaScriptEnabled) await settled(page);
        const box = (await frame.boundingBox())!;
        await context.close();
        return box;
      }),
    );
    for (const side of ["x", "y", "width", "height"] as const) {
      expect(Math.abs(plain[side] - scripted[side])).toBeLessThan(1);
    }
    expect(plain.width).toBeGreaterThan(width * 0.6);
  });
}

for (const [slug, { pageFrame, rows }] of Object.entries(BOARDS)) {
  test(`${slug}: the page shows the section its board picks`, async ({
    page,
  }) => {
    await page.goto(`/projects/${slug}`);
    await settled(page);
    const shown = await page.evaluate(() => {
      const board = document.querySelector("[data-board]")!;
      const { left, right, top, bottom } = board.getBoundingClientRect();
      return [...board.querySelectorAll("[data-board-frame]")].flatMap(
        (frame) => {
          const box = frame.getBoundingClientRect();
          const isInside =
            box.left >= left &&
            box.right <= right &&
            box.top >= top &&
            box.bottom <= bottom;
          return isInside ? frame.getAttribute("aria-label") : [];
        },
      );
    });
    const titles = rows.flatMap((row) => row.frames.map(({ title }) => title));
    expect(shown).toEqual([pageFrame ?? titles[1]]);
  });
}

test("a board that starts on its last section zooms out to all of them", async ({
  page,
}) => {
  const { rows, pageFrame } = BOARDS["skyway-gateway"];
  const titles = rows.flatMap((row) => row.frames.map(({ title }) => title));
  expect(pageFrame).toBe(titles.at(-1));
  await page.goto("/projects/skyway-gateway");
  const atRest = await settled(page);
  await openButton(page).click();
  const opened = await settled(page);
  expect(opened.scale).toBeLessThan(atRest.scale);
  for (const title of titles)
    await expect(
      page.locator(`[data-board-frame][aria-label="${title}"]`),
    ).toBeInViewport({ ratio: 0.99 });
});

test("a board opens full screen and closes back into the page", async ({
  page,
}) => {
  await page.goto(`/projects/${BOARD.slug}`);
  await openButton(page).scrollIntoViewIfNeeded();
  const world = page.locator("[data-board] > div").first();
  await expect(world).toHaveJSProperty("inert", true);
  const atRest = await settled(page);
  const scroll = await page.evaluate(() => window.scrollY);

  await openButton(page).click();
  const dialog = page.getByRole("dialog");
  await expect(page.getByRole("button", { name: "Close" })).toBeFocused();
  await settled(page);
  expect(await dialog.boundingBox()).toEqual({
    x: 0,
    y: 0,
    ...page.viewportSize(),
  });
  await expect(world).toHaveJSProperty("inert", false);
  await expect(page.locator("html")).toHaveCSS("overflow", "hidden");

  await page.keyboard.press("Escape");
  await expect(openButton(page)).toBeFocused();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
  expect(await page.evaluate(() => window.scrollY)).toBe(scroll);
  const after = await settled(page);
  expect(after.scale).toBeCloseTo(atRest.scale, 3);
  expect(after.x).toBeCloseTo(atRest.x, 0);
});

test("drag, scroll and pinch move the board", async ({ page }) => {
  let before = await openBoard(page);
  await page.mouse.move(850, 440);
  await page.mouse.down();
  await page.mouse.move(900, 470, { steps: 4 });
  await page.mouse.move(950, 500, { steps: 4 });
  await page.mouse.up();
  let after = await view(page);
  expect(Math.abs(after.x - before.x - 100)).toBeLessThan(12);
  expect(Math.abs(after.y - before.y - 60)).toBeLessThan(12);

  before = after;
  await page.mouse.wheel(40, 80);
  after = await settled(page);
  expect(before.x - after.x).toBeCloseTo(40, 0);
  expect(before.y - after.y).toBeCloseTo(80, 0);

  before = after;
  const boardX = (900 - before.x) / before.scale;
  await page.mouse.move(900, 400);
  await page.keyboard.down("Control");
  await page.mouse.wheel(0, -50);
  await page.keyboard.up("Control");
  after = await settled(page);
  expect(after.scale).toBeGreaterThan(before.scale * 1.4);
  expect((900 - after.x) / after.scale).toBeCloseTo(boardX, 0);
});

test("Escape in the middle of a drag still closes the board", async ({
  page,
}) => {
  await openBoard(page);
  await page.mouse.move(850, 440);
  await page.mouse.down();
  await page.mouse.move(900, 470, { steps: 4 });
  await page.keyboard.press("Escape");
  await page.mouse.move(950, 500, { steps: 8 });
  await page.mouse.up();
  await expect(openButton(page)).toBeFocused();
  await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
});

for (const [where, x, y] of [
  ["board", 850, 440],
  ["small map", 100, 660],
] as const) {
  test(`a press on the ${where} that never ends does not leave the board following the mouse`, async ({
    page,
  }) => {
    await openBoard(page);
    await page.mouse.move(x, y);
    // What a right-click menu does: the press arrives, letting go does not.
    await page.evaluate(
      ([clientX, clientY]) =>
        document.elementFromPoint(clientX, clientY)!.dispatchEvent(
          new PointerEvent("pointerdown", {
            bubbles: true,
            pointerId: 1,
            pointerType: "mouse",
            buttons: 1,
            clientX,
            clientY,
          }),
        ),
      [x, y] as const,
    );
    const before = await settled(page);
    await page.mouse.move(x + 60, y - 40, { steps: 5 });
    expect(await settled(page)).toEqual(before);
  });
}

test("the controls, the list, the map and the keyboard all work", async ({
  page,
}) => {
  const overview = await openBoard(page);
  const toolbar = page.getByRole("toolbar", { name: "Board controls" });
  const press = (name: string) => toolbar.getByRole("button", { name }).click();

  await expect(toolbar).toContainText(`${Math.round(overview.scale * 100)}%`);
  await press("Next section");
  await expect(toolbar).toContainText(`1 of ${SECTIONS}`);
  await press("Next section");
  await expect(toolbar).toContainText(`2 of ${SECTIONS}`);
  const section = await settled(page);
  expect(section.scale).toBeGreaterThan(overview.scale);

  await press("Zoom in");
  expect((await settled(page)).scale).toBeGreaterThan(section.scale * 1.2);
  await press("Zoom out");
  expect((await settled(page)).scale).toBeCloseTo(section.scale, 2);
  await press("Show the whole board");
  await expect(toolbar).toContainText("Overview");
  expect((await settled(page)).scale).toBeCloseTo(overview.scale, 2);

  const last = page
    .getByRole("navigation", { name: "On this board" })
    .getByRole("button")
    .last();
  await last.click();
  await expect(toolbar).toContainText(`${SECTIONS} of ${SECTIONS}`);
  await expect(last).toHaveAttribute("aria-pressed", "true");
  const atLast = await settled(page);
  await page.keyboard.press("ArrowRight");
  expect((await settled(page)).x).toBeLessThan(atLast.x - 50);
  await page.keyboard.press("Alt+ArrowUp");
  expect((await settled(page)).y).toBeCloseTo(atLast.y, 0);
  await page.keyboard.press("0");
  await expect(toolbar).toContainText("Overview");
  const whole = await settled(page);

  // The small map sits in the bottom left corner.
  await page.mouse.click(50, page.viewportSize()!.height - 60);
  const moved = await settled(page);
  expect(
    Math.abs(moved.x - whole.x) + Math.abs(moved.y - whole.y),
  ).toBeGreaterThan(50);

  for (let i = 0; i < 12; i++) await page.keyboard.press("Tab");
  expect(
    await page.evaluate(() =>
      Boolean(document.activeElement?.closest("[data-board-controls]")),
    ),
  ).toBe(true);
});

test("a click on a section's title goes to it, a drag from it does not", async ({
  page,
}) => {
  const overview = await openBoard(page);
  const toolbar = page.getByRole("toolbar", { name: "Board controls" });
  const title = page.locator('[data-go-to-frame="1"]');
  const box = (await title.boundingBox())!;
  const at = [box.x + 20, box.y + box.height / 2] as const;

  await page.mouse.move(...at);
  await page.mouse.down();
  await page.mouse.move(at[0] + 80, at[1] + 40, { steps: 5 });
  await page.mouse.up();
  await expect(toolbar).toContainText("Overview");
  expect((await settled(page)).scale).toBeCloseTo(overview.scale, 3);

  await title.click();
  await expect(toolbar).toContainText(`2 of ${SECTIONS}`);
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test("one finger moves the board and two zoom it", async ({ page }) => {
    await openBoard(page);
    await page.getByRole("button", { name: "Next section" }).tap();
    let before = await settled(page);
    expect(before.scale).toBeGreaterThanOrEqual(0.4);

    const session = await page.context().newCDPSession(page);
    const touch = (
      type: "touchStart" | "touchMove" | "touchEnd",
      ...points: [number, number][]
    ) =>
      session.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: points.map(([x, y], id) => ({ x, y, id })),
      });

    await touch("touchStart", [200, 400]);
    await touch("touchMove", [190, 390]);
    await touch("touchMove", [150, 350]);
    await touch("touchEnd");
    let after = await settled(page);
    expect(after.x).toBeLessThan(before.x - 25);
    expect(after.y).toBeLessThan(before.y - 25);

    before = after;
    await touch("touchStart", [150, 400], [250, 400]);
    await touch("touchMove", [130, 400], [270, 400]);
    await touch("touchMove", [100, 400], [300, 400]);
    await touch("touchEnd");
    after = await settled(page);
    expect(after.scale).toBeGreaterThan(before.scale * 1.6);

    await page.getByRole("button", { name: "Close" }).tap();
    await expect(openButton(page)).toBeVisible();
  });
});

for (const width of [360, 320]) {
  test(`the toolbar fits a phone ${width} wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 });
    await openBoard(page);
    const buttons = page.getByRole("toolbar").getByRole("button");
    for (const button of await buttons.all()) {
      const box = (await button.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(12);
      expect(box.x + box.width).toBeLessThanOrEqual(width - 12);
    }
  });
}

test("reduced motion opens the board at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(`/projects/${BOARD.slug}`);
  await openButton(page).click();
  const box = await page.getByRole("dialog").boundingBox();
  expect(box?.width).toBe(page.viewportSize()?.width);
  await expect(page.getByRole("button", { name: "Close" })).toBeFocused();
  // The box on the small map has found its size.
  const lens = page.locator("[data-board-lens]");
  expect((await lens.boundingBox())!.width).toBeGreaterThan(100);
  await page.keyboard.press("Escape");
  await expect(openButton(page)).toBeFocused();
});
