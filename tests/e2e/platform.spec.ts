import { test, expect } from "@playwright/test";
import { buildSync } from "esbuild";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
const script = buildSync({
  entryPoints: ["tests/fixtures/platform.tsx"],
  bundle: true,
  write: false,
  format: "iife",
  platform: "browser",
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"', "process.env": "{}" },
}).outputFiles[0].text;
function styles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? styles(path.join(dir, e.name))
      : e.name.endsWith(".css")
        ? [readFileSync(path.join(dir, e.name), "utf8")]
        : [],
  );
}
const css = styles(".next/static").join("\n");
test.beforeEach(async ({ page }) => {
  await page.route("**/__platform-*", (r) =>
    r.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html lang="en"><head><title>Isolated platform test</title><style>${css}</style></head><body><div id="root"></div><script>${script.replace(/<\/script/gi, "<\\/script")}</script></body></html>`,
    }),
  );
});
test("visual editor updates the shared preview and keeps local publication disabled", async ({
  page,
}, info) => {
  test.skip(
    info.project.name !== "desktop-chromium",
    "Desktop editor workflow",
  );
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/__platform-admin");
  await page.getByRole("button", { name: "Edit", exact: true }).first().click();
  await page
    .getByLabel("Application name", { exact: true })
    .fill("Edited preview title");
  const preview = page.frameLocator('iframe[title="Live application preview"]');
  await expect(preview.locator(".application-hero h2")).toHaveText(
    "Edited preview title",
  );
  await page.getByRole("tab", { name: "Layout", exact: true }).click();
  await page.getByLabel("Presentation mode").selectOption("tabs");
  await expect(preview.getByRole("tablist")).toBeVisible();
  await page
    .getByRole("button", { name: "Save draft", exact: true })
    .first()
    .click();
  await expect(page.getByRole("status")).toContainText("memory");
  await expect(
    page.getByRole("button", { name: "Publish changes" }),
  ).toBeDisabled();
  await page.getByRole("tab", { name: "Appearance", exact: true }).click();
  await page.screenshot({ path: "../youtility-editor.png" });
});
test("tabs support keyboard navigation and cap matching approved reviews at six", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/__platform-explorer");
  const tabs = page.getByRole("tablist");
  await tabs.getByRole("tab", { name: "Reviews", exact: true }).click();
  await expect(page.locator(".review-bubble")).toHaveCount(6);
  await expect(page.locator(".review-bubble").first()).toBeVisible();
  await expect(
    page
      .locator(".review-bubble")
      .first()
      .locator(".review-rating svg.lucide-star"),
  ).toHaveCount(5);
  await expect(
    page
      .locator(".review-bubble")
      .first()
      .locator('.review-rating svg[fill="currentColor"]'),
  ).toHaveCount(4);
  await expect(page.locator(".review-bubble")).not.toContainText([
    "Synthetic test user 6",
  ]);
  await tabs.getByRole("tab", { name: "Reviews", exact: true }).focus();
  await page.keyboard.press("Home");
  await expect(tabs.getByRole("tab").first()).toBeFocused();
  await expect(page.locator(".application-hero h2")).toHaveText("Checkmate");
  await page.keyboard.press("ArrowRight");
  await expect(tabs.getByRole("tab").nth(1)).toHaveAttribute(
    "aria-selected",
    "true",
  );
});
