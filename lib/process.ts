import { MAX_INPUT_BYTES, detectKind, type Kind } from "./detect";
import { log } from "./logger";
import { render, type Rendered } from "./render";

const TIMEOUT_MS = 90_000;

export type Output = Rendered & { kind: Kind };

function withTimeout<T>(promise: Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("This photo took too long. Try a smaller one.")), TIMEOUT_MS);
    promise.then(resolve, reject).finally(() => clearTimeout(timer));
  });
}

async function decodeHeic(file: Blob): Promise<Blob> {
  try {
    const heic2any = (await import("heic2any")).default;
    const out = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.95 });
    return Array.isArray(out) ? out[0] : out;
  } catch {
    // Some newer iPhone files are not supported by heic2any, so try a newer decoder.
    log("warn", "heic_fallback_decoder");
    const { heicTo } = await import("heic-to");
    return heicTo({ blob: file, type: "image/jpeg", quality: 0.95 });
  }
}

function renderInWorker(blob: Blob): Promise<Rendered> {
  const worker = new Worker(new URL("./render.worker.ts", import.meta.url));
  return withTimeout(
    new Promise<Rendered>((resolve, reject) => {
      worker.onmessage = ({ data }) => (data.ok ? resolve(data.result) : reject(new Error(data.message)));
      worker.onerror = () => reject(new Error("Background processing failed."));
      worker.postMessage(blob);
    }),
  ).finally(() => worker.terminate());
}

/** For browsers without OffscreenCanvas, or if the worker fails. <img> applies EXIF rotation itself. */
async function renderOnPage(blob: Blob): Promise<Rendered> {
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return await render(img, img.naturalWidth, img.naturalHeight, (w, h) =>
      Object.assign(document.createElement("canvas"), { width: w, height: h }),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function processPhoto(file: File): Promise<Output> {
  if (file.size > MAX_INPUT_BYTES) throw new Error("This file is over 60 MB. Choose a smaller one.");
  const kind = detectKind(new Uint8Array(await file.slice(0, 12).arrayBuffer()));
  if (!kind) throw new Error("This is not a supported photo. Use HEIC, JPEG, PNG or WebP.");

  const started = performance.now();
  try {
    const blob = kind === "HEIC" ? await withTimeout(decodeHeic(file)) : file;
    let result: Rendered;
    try {
      if (typeof OffscreenCanvas === "undefined") throw new Error("no OffscreenCanvas");
      result = await renderInWorker(blob);
    } catch {
      result = await withTimeout(renderOnPage(blob));
    }
    log("info", "photo_processed", { kind, ms: Math.round(performance.now() - started), bytes: result.blob.size });
    return { ...result, kind };
  } catch (error) {
    log("error", "photo_failed", { kind, reason: String(error) });
    if (error instanceof Error && error.message.startsWith("This")) throw error;
    throw new Error("This photo could not be read. It may be damaged.");
  }
}
