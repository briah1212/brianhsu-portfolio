/** Turns a picture into text, away from the page, because it takes a while. */
export interface EncodeRequest {
  picture: ImageBitmap;
  width: number;
  height: number;
}

addEventListener("message", async (event: MessageEvent<EncodeRequest>) => {
  const { picture, width, height } = event.data;
  try {
    const canvas = new OffscreenCanvas(width, height);
    const context = canvas.getContext("2d");
    if (!context) throw new Error("No canvas");
    context.imageSmoothingQuality = "high";
    context.drawImage(picture, 0, 0, width, height);
    picture.close();
    const blob = await canvas.convertToBlob({
      type: "image/webp",
      quality: 0.9,
    });
    const reader = new FileReader();
    reader.onload = () => postMessage(reader.result);
    reader.onerror = () => postMessage(null);
    reader.readAsDataURL(blob);
  } catch {
    postMessage(null);
  }
});
