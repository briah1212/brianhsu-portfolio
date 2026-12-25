/**
 * Makes the picture shown when a page is shared: one per project, from its
 * cover, and one for every other page. Run it after adding a project or
 * changing a cover or title:
 *
 *   npm run build && npm start      # in one terminal
 *   npm run share-images            # in another
 */
import { chromium } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const SIZE = { width: 1200, height: 630 };

/** Fits the words and the picture on a page that has the site's styles. */
function layOut({ eyebrow, title, picture, framed }) {
  const words = `
    <div style="flex:1;display:flex;flex-direction:column;align-items:flex-start;gap:26px;min-width:0">
      <span style="background:var(--color-sun);border:2px solid var(--color-navy);border-radius:999px;box-shadow:0 4px 0 var(--color-navy);padding:8px 20px;font-size:22px;font-weight:600">${eyebrow}</span>
      <h1 style="font-size:${title.length > 22 ? 54 : 66}px;line-height:1.04">${title}</h1>
      <span style="display:flex;align-items:center;gap:14px;font-size:26px;font-weight:600">
        <img src="/site/mascot-small.webp" alt="" style="height:52px;width:auto">brianhsu.info
      </span>
    </div>`;
  const image = framed
    ? `<img src="${picture}" alt="" style="width:660px;aspect-ratio:16/10;border:3px solid var(--color-navy);border-radius:24px;box-shadow:0 9px 0 var(--color-navy)">`
    : `<img src="${picture}" alt="" style="width:660px;height:auto">`;
  document.body.innerHTML = `
    <div style="position:fixed;inset:0;display:flex;align-items:center;gap:44px;padding:0 54px;background:var(--color-mist)">
      ${words}${image}
    </div>`;
  return Promise.all([
    document.fonts.ready,
    ...[...document.images].map((img) => img.decode()),
  ]);
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: SIZE });

async function save(path, card) {
  await page.evaluate(layOut, card);
  await page.screenshot({
    path: `public${path}`,
    type: "jpeg",
    quality: 88,
    animations: "disabled",
  });
  console.log(path);
}

await page.goto(`${BASE}/projects`);
const projects = await page.locator("main li a").evaluateAll((links) =>
  links.map((link) => ({
    path: new URL(link.href).pathname,
    title: link.querySelector("h2").innerHTML,
  })),
);
for (const { path, title } of projects) {
  await page.goto(BASE + path);
  await save(`${path}/share.jpg`, {
    eyebrow: "Brian Hsu",
    title,
    picture: `${path}/cover.webp`,
    framed: true,
  });
}

await page.goto(BASE);
await save("/site/share.jpg", {
  eyebrow: await page.locator("main .animate-pop").first().innerText(),
  title: await page.locator("h1").innerHTML(),
  picture: "/site/laptop.webp",
  framed: false,
});
await browser.close();
