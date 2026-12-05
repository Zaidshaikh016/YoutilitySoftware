import { test, expect } from "@playwright/test";
import { buildSync } from "esbuild";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

// Bundle the real components into an intercepted test page. No test route or
// invented assets are included in the public Next application.
const script = buildSync({
  entryPoints: ["tests/fixtures/components.tsx"],
  bundle: true,
  write: false,
  format: "iife",
  platform: "browser",
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"', "process.env": "{}" },
}).outputFiles[0].text;
function cssFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? cssFiles(path.join(directory, entry.name))
      : entry.name.endsWith(".css")
        ? [path.join(directory, entry.name)]
        : [],
  );
}
const css = cssFiles(`${process.env.NEXT_BUILD_DIR || ".next"}/static`)
  .map((file) => readFileSync(file, "utf8"))
  .join("\n");
test("gallery focus, keyboard navigation, image fallback and conditional links", async ({
  page,
}) => {
  await page.route("**/test-*.svg", (route) =>
    route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="600"><rect width="300" height="600" fill="#ddd"/></svg>',
    }),
  );
  await page.route("**/missing-test.png", (route) =>
    route.fulfill({ status: 404, body: "" }),
  );
  await page.route("**/_next/image?*", (route) =>
    route.fulfill({ status: 404, body: "" }),
  );
  await page.route("**/__component-tests", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html lang="en"><head><title>Component tests</title><style>${css}</style></head><body><div id="root"></div><script>${script.replace(/<\/script/gi, "<\\/script")}</script></body></html>`,
    }),
  );
  page.on("pageerror", (error) => {
    console.error("Fixture error:", error.message);
  });
  await page.goto("/__component-tests");
  await expect(
    page.getByRole("heading", { name: "Isolated component tests" }),
  ).toBeVisible();
  const trigger = page.getByRole("button", {
    name: "Enlarge Portrait fixture",
  });
  await trigger.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(
    dialog.getByRole("button", { name: "Close screenshot" }),
  ).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(dialog).toContainText("Landscape fixture");
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await expect(page.getByRole("link", { name: /Google Play/ })).toHaveAttribute(
    "href",
    "https://example.com/android",
  );
  await expect(page.getByRole("link", { name: /App Store/ })).toHaveCount(0);
  await expect(
    page.getByRole("img", { name: "Missing test image" }),
  ).toBeVisible();
  await page.getByLabel("Store artwork", { exact: true }).check();
  const gallery = page.locator(".gallery-store");
  await expect(gallery.locator("figcaption")).toHaveCount(0);
  for (const ratio of ["original", "9:16", "16:9"]) {
    await page.getByLabel("Artwork ratio", { exact: true }).selectOption(ratio);
    await expect(gallery).toHaveAttribute("data-ratio", ratio);
    await expect(gallery.locator(".screenshot-slide img").first()).toHaveCSS(
      "object-fit",
      "contain",
    );
    const box = await gallery
      .locator(".screenshot-slide > button")
      .first()
      .boundingBox();
    expect(box).not.toBeNull();
    const expected =
      ratio === "original" ? 0.5 : ratio === "9:16" ? 9 / 16 : 16 / 9;
    expect(box!.width / box!.height).toBeCloseTo(expected, 1);
  }
  await trigger.click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  const one = page.getByRole("region", { name: "Fixture 1", exact: true });
  await expect(one.getByRole("button", { name: "Next slide" })).toBeDisabled();
  const many = page.getByRole("region", { name: "Fixture 5", exact: true });
  await many.getByRole("button", { name: "Next slide" }).click();
  await expect(
    many.getByRole("button", { name: "Previous slide" }),
  ).toBeEnabled();
});

test("video falls back to muted autoplay and exposes keyboard controls", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(HTMLMediaElement.prototype, "play", {
      configurable: true,
      value: function (this: HTMLMediaElement) {
        if (!this.muted)
          return Promise.reject(new DOMException("Blocked", "NotAllowedError"));
        this.dispatchEvent(new Event("play"));
        return Promise.resolve();
      },
    });
    Object.defineProperty(HTMLMediaElement.prototype, "pause", {
      configurable: true,
      value: function (this: HTMLMediaElement) {
        this.dispatchEvent(new Event("pause"));
      },
    });
  });
  await page.route("https://example.com/test.webm", (route) => route.abort());
  await page.route("**/__video-tests", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html><head><style>${css}</style></head><body><div id="root"></div><script>${script.replace(/<\/script/gi, "<\\/script")}</script></body></html>`,
    }),
  );
  await page.goto("/__video-tests");
  await expect(
    page.getByRole("button", { name: "Enable sound" }),
  ).toBeAttached();
  await expect(
    page.getByRole("button", { name: "Pause video" }),
  ).toBeAttached();
  await page.evaluate(() => {
    document.body.style.minHeight = "3000px";
    window.scrollTo(0, 1200);
  });
  await expect(page.getByRole("button", { name: "Play video" })).toBeAttached();
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(
    page.getByRole("button", { name: "Pause video" }),
  ).toBeAttached();
  await page.keyboard.press("Tab");
  await expect(page.locator(".app-video-controls")).toHaveCSS("opacity", "1");
  await page.getByRole("button", { name: "Enable sound" }).click();
  await expect(page.locator("video")).toHaveJSProperty("muted", false);
  await page.getByRole("button", { name: "Mute video" }).click();
  await expect(page.locator("video")).toHaveJSProperty("muted", true);
  await expect(
    page.getByRole("slider", { name: "Video progress" }),
  ).toBeAttached();
});

test("video uploader rejects wrong files and previews a successful upload", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(HTMLVideoElement.prototype, "videoWidth", {
      get: () => 540,
    });
    Object.defineProperty(HTMLVideoElement.prototype, "videoHeight", {
      get: () => 716,
    });
    Object.defineProperty(HTMLMediaElement.prototype, "src", {
      set() {
        queueMicrotask(() => this.dispatchEvent(new Event("loadedmetadata")));
      },
    });
  });
  await page.route("**/__upload-tests", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<html><body><div id="root"></div><script>${script.replace(/<\/script/gi, "<\\/script")}</script></body></html>`,
    }),
  );
  await page.route("**/api/admin/video", (route) =>
    route.fulfill({
      json: {
        uploadUrl: "http://localhost:3107/test-upload",
        videoUrl: "https://example.com/uploaded.webm",
      },
    }),
  );
  await page.route("**/test-upload", (route) =>
    route.fulfill({ status: 200, body: "{}" }),
  );
  await page.route("https://example.com/uploaded.webm", (route) =>
    route.fulfill({ status: 200, body: "" }),
  );
  await page.goto("/__upload-tests");
  const input = page.getByLabel("Upload application video", { exact: true });
  await input.setInputFiles({
    name: "wrong.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("bad"),
  });
  await expect(page.getByRole("status")).toContainText("Choose an MP4 or WebM");
  await input.setInputFiles({
    name: "clip.webm",
    mimeType: "video/webm",
    buffer: Buffer.from("test fixture"),
  });
  await expect(
    page.getByLabel("Application video preview", { exact: true }),
  ).toHaveAttribute("src", "https://example.com/uploaded.webm");
  await page.getByRole("button", { name: "Remove video from draft" }).click();
  await expect(
    page.getByLabel("Application video preview", { exact: true }),
  ).toHaveCount(0);
});

test("portrait demos fit the viewport with controls inside on phones tablets and desktops", async ({
  page,
}) => {
  await page.route("https://example.com/test.webm", (r) => r.abort());
  await page.route("**/__video-tests", (r) =>
    r.fulfill({
      contentType: "text/html",
      body:
        '<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>' +
        css +
        '</style></head><body><div id="root"></div><script>' +
        script.replace(/<\/script/gi, "<\\/script") +
        "</script></body></html>",
    }),
  );
  await page.goto("/__video-tests");
  const video = page.locator(".app-video video");
  await video.evaluate((v) => {
    Object.defineProperty(v, "videoWidth", { value: 720 });
    Object.defineProperty(v, "videoHeight", { value: 960 });
    v.dispatchEvent(new Event("loadedmetadata"));
  });
  for (const [width, height] of [
    [390, 844],
    [844, 390],
    [768, 1024],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    const player = page.locator(".app-video");
    await expect(player).toBeVisible();
    const box = await player.boundingBox();
    const media = await video.boundingBox();
    expect(media!.height).toBeLessThanOrEqual(
      height - (width <= 760 ? 56 + 45 : 80 + 58) - 55,
    );
    expect(media!.width / media!.height).toBeCloseTo(0.75, 1);
    for (const control of await player.locator("button,input").all()) {
      const c = await control.boundingBox();
      expect(c!.x).toBeGreaterThanOrEqual(box!.x - 1);
      expect(c!.x + c!.width).toBeLessThanOrEqual(box!.x + box!.width + 1);
    }
  }
});
