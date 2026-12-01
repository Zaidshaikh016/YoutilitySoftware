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
const css = cssFiles(".next/static")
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
  const one = page.getByRole("region", { name: "Fixture 1", exact: true });
  await expect(one.getByRole("button", { name: "Next slide" })).toBeDisabled();
  const many = page.getByRole("region", { name: "Fixture 5", exact: true });
  await many.getByRole("button", { name: "Next slide" }).click();
  await expect(
    many.getByRole("button", { name: "Previous slide" }),
  ).toBeEnabled();
});
