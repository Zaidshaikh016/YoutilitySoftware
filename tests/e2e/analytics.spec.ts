import { test, expect } from "@playwright/test";
import { buildSync } from "esbuild";
const script = buildSync({
  entryPoints: ["tests/fixtures/analytics.tsx"],
  bundle: true,
  write: false,
  format: "iife",
  platform: "browser",
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  alias: { "next/navigation": "./tests/fixtures/analytics-navigation.ts" },
}).outputFiles[0].text;
test("refresh preserves the visitor ID and withdrawing choice stops identification", async ({
  page,
}) => {
  const events: { visitorId: string | null; kind: string; source: string }[] =
    [];
  await page.route("**/api/analytics", async (r) => {
    events.push(r.request().postDataJSON());
    await r.fulfill({ status: 204 });
  });
  await page.route("**/__analytics-fixture*", (r) =>
    r.fulfill({
      contentType: "text/html",
      body: `<div id="root"></div><script>${script.replace(/<\/script/gi, "<\\/script")}</script>`,
    }),
  );
  await page.goto("/__analytics-fixture?utm_source=instagram");
  await expect(
    page.getByRole("button", { name: "Allow visitor measurement" }),
  ).toBeVisible();
  expect(events).toHaveLength(0);
  await page.getByRole("button", { name: "Allow visitor measurement" }).click();
  await expect.poll(() => events.length).toBe(1);
  const id = events[0].visitorId;
  expect(id).toBeTruthy();
  expect(events[0].source).toBe("instagram");
  await page.reload();
  await expect.poll(() => events.length).toBe(2);
  expect(events[1].visitorId).toBe(id);
  expect(events[1].source).toBe("instagram");
  await page
    .getByRole("button", { name: "Privacy preferences", exact: true })
    .click();
  await page.getByRole("button", { name: "No thanks" }).click();
  await page.reload();
  await expect.poll(() => events.length).toBe(3);
  expect(events[2].visitorId).toBeNull();
});
