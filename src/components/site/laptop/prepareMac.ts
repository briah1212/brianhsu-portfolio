export const ZOOM_PICTURE = "/site/laptop-front.webp";

let zoomPicture: Promise<unknown> | undefined;

/** Gets the Mac's page and what it needs to start into the browser's cache. */
async function fetchMac(): Promise<void> {
  const response = await fetch("/mac");
  const page = new DOMParser().parseFromString(
    await response.text(),
    "text/html",
  );
  const files = page.querySelectorAll(
    'script[src], link[rel="stylesheet"], link[rel="preload"][href]',
  );
  await Promise.all(
    [...files].map((file) =>
      fetch(file.getAttribute("src") ?? file.getAttribute("href") ?? ""),
    ),
  );
}

/**
 * Called when someone goes near the laptop, not before: most visitors never
 * open the Mac, and Home shouldn't make them download it. Settles once the
 * zoom's picture can be shown.
 */
export function prepareMac(): Promise<unknown> {
  if (!zoomPicture) {
    const image = new Image();
    image.src = ZOOM_PICTURE;
    // Without them the Mac still opens, only slower.
    zoomPicture = image.decode().catch(() => {});
    void fetchMac().catch(() => {});
  }
  return zoomPicture;
}
