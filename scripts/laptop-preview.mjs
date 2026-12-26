/**
 * Takes the pictures of the desktop that Home needs for its laptop: the parts
 * of it, which the way in draws on the laptop's screen for someone who comes
 * back. Run it after changing how the desktop looks:
 *
 *   npm run build && npm start   # in one terminal
 *   npm run laptop-preview       # in another
 *
 * With a folder as its argument it also saves the whole desktop there, for
 * rendering the laptop's own pictures (public/site/laptop-*.webp) in Blender.
 */
import { chromium } from "@playwright/test";
import { writeFile } from "node:fs/promises";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const SCREENS = process.argv[2];
const JSON_PATH = "src/components/site/laptop/dive/parts.json";
/** The laptop's own screen. */
const viewport = { width: 1512, height: 982 };
const SCALE = 2;
/** Room for each part's shadow. */
const PAD = { window: 64, item: 12, "menu-bar": 0 };
const SHEET_WIDTH = 2304;

const browser = await chromium.launch();

async function capture(theme) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: SCALE,
    reducedMotion: "reduce",
  });
  await context.addInitScript(
    (saved) => localStorage.setItem("portfolio-theme", saved),
    theme,
  );
  const page = await context.newPage();
  await page.goto(`${BASE}/mac`);
  await page.getByLabel("Skip boot sequence").click();
  await page.locator("tv-mini-chart").waitFor();
  await page.locator('[data-part="window-home"]').waitFor();
  const note = page.getByRole("button", { name: "Dismiss" });
  await note.waitFor();
  await note.click();
  await page.mouse.move(viewport.width / 2, 60);
  // The stock chart takes a moment to draw.
  await page.waitForTimeout(6000);
  if (SCREENS) {
    await page.screenshot({ path: `${SCREENS}/desktop-${theme}.png` });
  }

  const found = await page.locator("[data-part]").evaluateAll((parts) =>
    parts.map((part) => {
      const { x, y, width, height } = part.getBoundingClientRect();
      return { name: part.dataset.part, x, y, width, height };
    }),
  );
  // Everything but the part goes, and what it says if that changes by the
  // day. The Mac remembers that itself (readContents.ts).
  await page.addStyleTag({
    content:
      "html,body{background:none!important}body *{visibility:hidden!important}" +
      "[data-shot],[data-shot] *{visibility:visible!important}" +
      "[data-shot][data-live] *,[data-shot] [data-live]{visibility:hidden!important}",
  });
  const shots = [];
  for (const { name, ...box } of found) {
    const pad = PAD[name] ?? PAD[name.split("-")[0]] ?? 16;
    await page.locator(`[data-part="${name}"]`).evaluate((part) => {
      document.querySelector("[data-shot]")?.removeAttribute("data-shot");
      part.dataset.shot = "";
    });
    const left = Math.max(0, Math.floor(box.x - pad));
    const top = Math.max(0, Math.floor(box.y - pad));
    const clip = {
      x: left,
      y: top,
      width:
        Math.min(viewport.width, Math.ceil(box.x + box.width + pad)) - left,
      height:
        Math.min(viewport.height, Math.ceil(box.y + box.height + pad)) - top,
    };
    const picture = await page.screenshot({ clip, omitBackground: true });
    shots.push({
      name,
      picture: `data:image/png;base64,${picture.toString("base64")}`,
      // Where the part itself is in its picture, in the page's pixels.
      inset: [box.x - left, box.y - top, box.width, box.height],
      size: [clip.width, clip.height],
    });
  }
  await context.close();
  return shots;
}

/** Puts the pictures on one sheet, at the scale they show at. */
async function pack(shots) {
  const page = await browser.newPage();
  const result = await page.evaluate(
    async ({ shots, width, scale }) => {
      const sorted = shots.toSorted((a, b) => b.size[1] - a.size[1]);
      let [x, y, row] = [4, 4, 0];
      const places = {};
      for (const { name, size, inset } of sorted) {
        const [w, h] = size.map((side) => Math.round(side * scale));
        if (x + w + 4 > width) [x, y, row] = [4, y + row + 8, 0];
        places[name] = { at: [x, y, w, h], size, inset };
        x += w + 8;
        row = Math.max(row, h);
      }
      const sheet = Object.assign(document.createElement("canvas"), {
        width,
        height: y + row + 4,
      });
      const context = sheet.getContext("2d");
      context.imageSmoothingQuality = "high";
      for (const { name, picture } of shots) {
        const image = new Image();
        image.src = picture;
        await image.decode();
        context.drawImage(image, ...places[name].at);
      }
      return { places, sheet: sheet.toDataURL("image/webp", 0.86) };
    },
    { shots, width: SHEET_WIDTH, scale: 1.5 },
  );
  await page.close();
  return result;
}

const places = {};
for (const theme of ["dark", "light"]) {
  const packed = await pack(await capture(theme));
  places[theme] = packed.places;
  const bytes = Buffer.from(packed.sheet.split(",")[1], "base64");
  await writeFile(`public/site/desktop-parts-${theme}.webp`, bytes);
  console.log(theme, Object.keys(packed.places).length, bytes.length);
}
await writeFile(JSON_PATH, `${JSON.stringify(places)}\n`);
await browser.close();
