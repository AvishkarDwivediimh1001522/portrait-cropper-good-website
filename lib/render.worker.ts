import { render } from "./render";

self.onmessage = async (event: MessageEvent<Blob>) => {
  try {
    const bitmap = await createImageBitmap(event.data, { imageOrientation: "from-image" });
    try {
      const result = await render(bitmap, bitmap.width, bitmap.height, (w, h) => new OffscreenCanvas(w, h));
      self.postMessage({ ok: true, result });
    } finally {
      bitmap.close();
    }
  } catch (error) {
    self.postMessage({ ok: false, message: error instanceof Error ? error.message : "Processing failed" });
  }
};
