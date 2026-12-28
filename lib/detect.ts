export const MAX_INPUT_BYTES = 60 * 1024 * 1024;

const HEIC_BRANDS = ["heic", "heix", "hevc", "hevx", "heim", "heis", "mif1", "msf1"];

export type Kind = "HEIC" | "JPEG" | "PNG" | "WebP";

/** Trusts the file's first bytes over its name, so a HEIC renamed to .jpg is still caught. */
export function detectKind(head: Uint8Array): Kind | null {
  const text = (from: number, to: number) => String.fromCharCode(...head.slice(from, to));
  if (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return "JPEG";
  if (head[0] === 0x89 && text(1, 4) === "PNG") return "PNG";
  if (text(0, 4) === "RIFF" && text(8, 12) === "WEBP") return "WebP";
  if (text(4, 8) === "ftyp" && HEIC_BRANDS.includes(text(8, 12))) return "HEIC";
  return null;
}
