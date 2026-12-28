import { describe, expect, it } from "vitest";
import { detectKind } from "../../lib/detect";
import { centerCrop, outputSize } from "../../lib/geometry";

describe("centerCrop", () => {
  it("trims the sides of a wide photo", () => {
    expect(centerCrop(3000, 1500)).toEqual({ x: 1000, y: 0, width: 1000, height: 1500 });
  });
  it("trims top and bottom of a tall photo", () => {
    expect(centerCrop(1000, 2000)).toEqual({ x: 0, y: 250, width: 1000, height: 1500 });
  });
});

describe("outputSize", () => {
  it("caps at 1600 x 2400", () => expect(outputSize(centerCrop(8000, 6000))).toEqual({ width: 1600, height: 2400 }));
  it("keeps an exact 2:3 and never upscales", () => expect(outputSize(centerCrop(101, 500))).toEqual({ width: 100, height: 150 }));
});

describe("detectKind", () => {
  const bytes = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0));
  it("reads HEIC from the header", () => expect(detectKind(bytes("\0\0\0\x18ftypheic"))).toBe("HEIC"));
  it("reads JPEG, PNG and WebP", () => {
    expect(detectKind(bytes("\xff\xd8\xff\xe0"))).toBe("JPEG");
    expect(detectKind(bytes("\x89PNG\r\n"))).toBe("PNG");
    expect(detectKind(bytes("RIFF0000WEBP"))).toBe("WebP");
  });
  it("rejects other files", () => expect(detectKind(bytes("%PDF-1.7 abcd"))).toBeNull());
});
