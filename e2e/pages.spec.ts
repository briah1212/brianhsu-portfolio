import { expect, test } from "@playwright/test";
import { PROJECTS } from "../src/content/projects";

const PAGES = [
  { path: "/", heading: "Hi, I'm Brian Hsu." },
  { path: "/projects", heading: "Projects" },
  { path: "/about", heading: "About" },
  { path: "/contact", heading: "Contact" },
  ...PROJECTS.map(({ slug, title }) => ({
    path: `/projects/${slug}`,
    heading: title,
  })),
];

for (const { path, heading } of PAGES) {
  test(`${path} loads clean and fits a phone`, async ({ page }) => {
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") problems.push(message.text());
    });

    await page.setViewportSize({ width: 390, height: 844 });
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
    await page.waitForLoadState("load");

    for (const width of [390, 768, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, `sideways scroll at ${width}px`).toBeLessThanOrEqual(0);
    }
    expect(problems).toEqual([]);
  });
}

test("the filter is part of the address", async ({ page }) => {
  const cards = page.locator("main li");
  await page.goto("/projects");
  await expect(cards).toHaveCount(PROJECTS.length);

  await page.getByRole("button", { name: "Research" }).click();
  await expect(page).toHaveURL("/projects?type=research");
  await expect(cards).toHaveCount(3);

  await page.reload();
  await expect(cards).toHaveCount(3);
  await expect(page.getByRole("button", { name: "Research" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await page.getByRole("button", { name: "Academics" }).click();
  await expect(cards).toHaveCount(2);
  await page.goBack();
  await expect(cards).toHaveCount(3);
});

test("next and previous walk through every project and wrap", async ({ page }) => {
  await page.goto(`/projects/${PROJECTS[0].slug}`);
  const nav = page.getByRole("navigation", { name: "More projects" });
  for (const { title } of [...PROJECTS.slice(1), PROJECTS[0]]) {
    await nav.getByRole("link").last().click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
  }
});
