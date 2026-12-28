import { MAX_BYTES, QUALITIES, centerCrop, outputSize } from "./geometry";

export interface Rendered { blob: Blob; width: number; height: number }

type AnyCanvas = HTMLCanvasElement | OffscreenCanvas;

function toBlob(canvas: AnyCanvas, quality: number): Promise<Blob> {
  if ("convertToBlob" in canvas) return canvas.convertToBlob({ type: "image/jpeg", quality });
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("The browser could not create the JPEG."))), "image/jpeg", quality),
  );
}

/** Crop, flatten onto white, then lower quality (and, if needed, size) until under the limit. */
export async function render(
  source: CanvasImageSource,
  srcWidth: number,
  srcHeight: number,
  createCanvas: (w: number, h: number) => AnyCanvas,
): Promise<Rendered> {
  const crop = centerCrop(srcWidth, srcHeight);
  for (let scale = 1; scale > 0.1; scale *= 0.8) {
    const { width, height } = outputSize(crop, scale);
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext("2d") as CanvasRenderingContext2D | null;
    if (!ctx) throw new Error("Not enough memory to draw this photo. Close other tabs and try again.");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(source, crop.x, crop.y, crop.width, crop.height, 0, 0, width, height);
    for (const quality of QUALITIES) {
      const blob = await toBlob(canvas, quality);
      if (blob.size <= MAX_BYTES) return { blob, width, height };
    }
  }
  throw new Error("This photo could not be compressed under 2 MB.");
}
