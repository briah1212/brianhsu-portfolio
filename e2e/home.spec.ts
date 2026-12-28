import { expect, test, type Page } from "@playwright/test";

const part = (page: Page, name: string) =>
  page.locator(`[data-home="${name}"]`);
const knob = (page: Page) => page.getByRole("button", { name: "Lights off" });
const html = (page: Page) => page.locator("html");

/** Where the middle of it is, sideways. */
const middleOf = async (page: Page, name: string) => {
  const box = (await part(page, name).boundingBox())!;
  return box.x + box.width / 2;
};

/** The cord drops in, so wait until it hangs still. */
async function hangs(page: Page) {
  await expect(knob(page)).toBeVisible();
  let last = -1;
  await expect
    .poll(async () => {
      const { y } = (await knob(page).boundingBox())!;
      const moved = Math.abs(y - last);
      last = y;
      return y > 40 && moved < 0.5;
    })
    .toBe(true);
  const { x, y, width, height } = (await knob(page).boundingBox())!;
  return { x: x + width / 2, y: y + height / 2 };
}

test("a pull on the cord turns the lights off, and another back on", async ({
  page,
}) => {
  await page.goto("/");
  await expect(part(page, "sky").locator(".home-window").first()).toHaveCSS(
    "opacity",
    "0",
  );
  for (const lights of ["off", null]) {
    const { x, y } = await hangs(page);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + 12, { steps: 3 });
    await page.waitForTimeout(150);
    // Not far enough yet.
    expect(await html(page).getAttribute("data-lights")).not.toBe(lights);
    await page.mouse.move(x, y + 50, { steps: 5 });
    await expect
      .poll(() => html(page).getAttribute("data-lights"))
      .toBe(lights);
    await page.mouse.up();
  }
});

test("the cord works with a tap and from the keyboard", async ({ page }) => {
  await page.goto("/");
  const { x, y } = await hangs(page);
  await page.mouse.click(x, y);
  await expect(html(page)).toHaveAttribute("data-lights", "off");
  await expect(knob(page)).toHaveAttribute("aria-pressed", "true");
  await expect(part(page, "sky").locator(".home-window").first()).not.toHaveCSS(
    "opacity",
    "0",
  );

  await knob(page).focus();
  await page.keyboard.press("Enter");
  await expect(html(page)).not.toHaveAttribute("data-lights");
  await expect(knob(page)).toHaveAttribute("aria-pressed", "false");
});

test("only Home is ever in the dark", async ({ page }) => {
  await page.goto("/");
  await knob(page).focus();
  await page.keyboard.press("Enter");
  await expect(html(page)).toHaveAttribute("data-lights", "off");
  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("link", { name: "About" })
    .click();
  await page.waitForURL("/about");
  await expect(html(page)).not.toHaveAttribute("data-lights");

  // And back, with everything in its place once.
  await page.getByRole("link", { name: "Brian Hsu" }).first().click();
  await page.waitForURL("/");
  await expect(part(page, "sky").locator("svg")).toHaveCount(1);
  await expect(knob(page)).toBeVisible();
});

test("the little guy runs the way you scroll, and goes home at the top", async ({
  page,
}) => {
  await page.goto("/");
  await expect(part(page, "runner")).toBeVisible();
  expect(await middleOf(page, "runner")).toBeLessThan(0);

  await page.mouse.move(700, 300);
  for (let i = 0; i < 12; i++) {
    await page.mouse.wheel(0, 40);
    await page.waitForTimeout(50);
  }
  await expect.poll(() => middleOf(page, "runner")).toBeGreaterThan(60);
  const there = await middleOf(page, "runner");
  // Left alone, he strolls on.
  await expect
    .poll(async () => Math.abs((await middleOf(page, "runner")) - there), {
      timeout: 10_000,
    })
    .toBeGreaterThan(80);

  await page.evaluate(() => scrollTo(0, 0));
  await expect
    .poll(
      async () => {
        const x = await middleOf(page, "runner");
        return x < -40 || x > page.viewportSize()!.width + 40;
      },
      { timeout: 15_000 },
    )
    .toBe(true);
});

test("behind the laptop, he hides from the pointer", async ({ page }) => {
  await page.goto("/");
  await page.mouse.move(5, 500);
  const peeker = part(page, "peeker");
  await expect(peeker).toBeVisible({ timeout: 15_000 });
  const box = (await peeker.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 3, {
    steps: 4,
  });
  await expect(peeker).toBeHidden({ timeout: 1500 });
});

test("his tricks are not in the way of the keyboard", async ({ page }) => {
  await page.goto("/");
  await expect(knob(page)).toBeVisible();
  const reached = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("main button")]
      .filter((button) => button.tabIndex >= 0)
      .map((button) => button.getAttribute("aria-label")),
  );
  expect(reached).toEqual(["Lights off"]);
});

test("with less motion everything stays still, and the lights work", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(part(page, "peeker")).toBeVisible();
  const cab = await middleOf(page, "cab");
  await knob(page).click();
  await expect(html(page)).toHaveAttribute("data-lights", "off");
  await page.waitForTimeout(500);
  expect(await middleOf(page, "cab")).toBe(cab);
});

test("a phone gets the street and the cord too", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const { x, y } = await hangs(page);
  await page.mouse.click(x, y);
  await expect(html(page)).toHaveAttribute("data-lights", "off");
  // The cord stays clear of the menu.
  const menu = page.getByRole("navigation", { name: "Main" });
  const last = (await menu.getByRole("link").last().boundingBox())!;
  expect(x - 17).toBeGreaterThan(last.x + last.width - 1);
});
