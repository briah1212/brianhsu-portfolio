import { expect, test } from "@playwright/test";
import { PROJECTS } from "../src/content/projects";

const PAGES = [
  "/",
  "/projects",
  ...PROJECTS.map(({ slug }) => `/projects/${slug}`),
  "/about",
  "/contact",
  "/mac",
];

test("every page has its own title, description, address and share image", async ({
  request,
}) => {
  const titles = new Set<string>();
  for (const path of PAGES) {
    const html = await (await request.get(path)).text();
    const find = (pattern: RegExp) => pattern.exec(html)?.[1] ?? "";
    const title = find(/<title>([^<]+)</);
    expect(title).toMatch(path === "/" ? /^Brian Hsu$/ : /^.+ - Brian Hsu$/);
    titles.add(title);
    expect(find(/<meta name="description" content="([^"]+)/)).not.toBe("");
    const address = `https://brianhsu.info${path === "/" ? "" : path}`;
    expect(find(/<link rel="canonical" href="([^"]+)/)).toBe(address);
    const image = find(/<meta property="og:image" content="([^"]+)/);
    const response = await request.get(new URL(image).pathname);
    expect(response.headers()["content-type"]).toBe("image/jpeg");
  }
  expect(titles.size).toBe(PAGES.length);
});

test("the sitemap lists every page, and robots.txt points to it", async ({
  request,
}) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const listed = [...sitemap.matchAll(/<loc>([^<]+)</g)].map(
    ([, url]) => new URL(url).pathname,
  );
  expect(listed).toEqual(PAGES);
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Sitemap: https://brianhsu.info/sitemap.xml");
});

for (const path of ["/nope", "/nope/deeper", "/projects/nope", "/mac/nope"]) {
  test(`${path} is a 404 page with a way back`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { name: "Page not found" }),
    ).toBeVisible();
    await expect(page).toHaveTitle("Page not found - Brian Hsu");
    await page.getByRole("link", { name: "Back to Home" }).click();
    await expect(page).toHaveURL("/");
  });
}
