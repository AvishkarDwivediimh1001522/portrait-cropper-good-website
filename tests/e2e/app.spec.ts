import { expect, test, type Page } from "@playwright/test";
import path from "node:path";

const fixture = (name: string) => path.join(__dirname, "..", "fixtures", name);

async function crop(page: Page, name: string) {
  await page.goto("/");
  await page.getByLabel("Photos to crop").setInputFiles(fixture(name));
}

/** Reads the downloaded result back: size, bytes and two sample pixels. */
async function result(page: Page) {
  const image = page.getByRole("region", { name: "Latest photo" }).locator("img");
  await expect(image).toBeVisible({ timeout: 60_000 });
  return image.evaluate(async (img: HTMLImageElement) => {
    const blob = await (await fetch(img.src)).blob();
    const bitmap = await createImageBitmap(blob);
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(bitmap, 0, 0);
    const pixel = (x: number, y: number) => Array.from(ctx.getImageData(x, y, 1, 1).data.slice(0, 3));
    return {
      type: blob.type, bytes: blob.size, width: bitmap.width, height: bitmap.height,
      top: pixel(bitmap.width / 2, 5), corner: pixel(2, 2),
    };
  });
}

for (const name of ["landscape.jpg", "sideways.jpg", "sideways.heic", "transparent.png"]) {
  test(`crops ${name} to 4:6`, async ({ page }) => {
    await crop(page, name);
    const out = await result(page);
    expect(out.type).toBe("image/jpeg");
    expect(out.width * 3).toBe(out.height * 2);
    expect(out.bytes).toBeLessThanOrEqual(1_900_000);
    if (name.startsWith("sideways")) {
      expect(out.top[0]).toBeGreaterThan(180); // red band is back on top
      expect(out.top[2]).toBeLessThan(90);
    }
    if (name === "transparent.png") expect(Math.min(...out.corner)).toBeGreaterThan(245);
  });
}

test("explains a file it cannot read", async ({ page }) => {
  await crop(page, "broken.jpg");
  await expect(page.getByRole("alert").filter({ hasText: "not a supported photo" })).toBeVisible();
});

test("removes a photo and brings it back", async ({ page }) => {
  await crop(page, "landscape.jpg");
  await result(page);
  await page.getByRole("button", { name: "Remove landscape.jpg" }).click();
  await expect(page.getByText("Your cropped photos will be listed here")).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByRole("button", { name: "Remove landscape.jpg" })).toBeVisible();
});

test("pages have no sideways scroll, and the phone menu works", async ({ page, isMobile }) => {
  for (const url of ["/", "/about", "/contact"]) {
    await page.goto(url);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
  if (!isMobile) return;
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("navigation", { name: "Mobile" }).getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL(/about/);
  await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
});

test("health checks answer", async ({ request }) => {
  for (const url of ["/api/health", "/api/ready"]) expect((await request.get(url)).ok()).toBe(true);
});
