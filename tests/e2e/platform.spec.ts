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
const css = styles(`${process.env.NEXT_BUILD_DIR || ".next"}/static`).join(
  "\n",
);

test("featured and secondary videos edit independently and walkthroughs load only when opened", async ({
  page,
  isMobile,
}) => {
  await page.goto("/__platform-admin");
  await page.getByRole("button", { name: "Edit", exact: true }).first().click();
  await page
    .getByLabel("Application video URL", { exact: true })
    .fill("https://example.com/trailer.mp4");
  await page
    .getByLabel("Secondary video title", { exact: true })
    .fill("Offline AI walkthrough");
  await page
    .getByLabel("Secondary video URL", { exact: true })
    .fill("https://example.com/offline.mp4");
  if (isMobile)
    await page
      .getByRole("button", { name: "Show live preview", exact: true })
      .click();
  const frame = page.frameLocator('iframe[title="Live application preview"]');
  await expect(frame.locator(".app-video video")).toHaveAttribute(
    "src",
    "https://example.com/trailer.mp4",
  );
  await expect(frame.locator(".secondary-video video")).toHaveCount(0);
  await frame.getByText("Offline AI walkthrough", { exact: true }).click();
  await expect(frame.locator(".secondary-video video")).toHaveAttribute(
    "src",
    "https://example.com/offline.mp4",
  );
  await expect(frame.locator(".secondary-video video")).not.toHaveAttribute(
    "autoplay",
  );
  await expect(
    frame.getByRole("link", { name: /Open walkthrough video/ }),
  ).toHaveAttribute("href", "https://example.com/offline.mp4");
  await frame.getByText("Offline AI walkthrough", { exact: true }).click();
  await expect(frame.locator(".secondary-video video")).toHaveCount(0);
  await expect(frame.locator(".app-video video")).toHaveAttribute(
    "src",
    "https://example.com/trailer.mp4",
  );
  if (isMobile)
    await page
      .getByRole("button", { name: "Edit content", exact: true })
      .click();
  await page
    .getByRole("button", { name: "Save draft", exact: true })
    .first()
    .click();
  await expect(page.locator(".admin-status")).toContainText(
    "Local preview updated in memory",
  );
});

test("social account settings update the shared preview and grey out cleared links", async ({
  page,
}) => {
  await page.goto("/__platform-admin");
  await page
    .getByRole("button", { name: "Website settings", exact: true })
    .click();
  const editor = page.locator(".social-editor");
  await expect(editor.getByLabel("LinkedIn profile URL")).toHaveValue(
    "https://www.linkedin.com/in/zaid-shaikh-2000/",
  );
  await editor
    .getByLabel("LinkedIn profile URL")
    .fill("https://www.linkedin.com/company/example/");
  await expect(
    editor.getByRole("link", { name: /Visit LinkedIn/ }),
  ).toHaveAttribute("href", "https://www.linkedin.com/company/example/");
  await editor.getByLabel("LinkedIn profile URL").fill("");
  await expect(
    editor.getByText("Not available yet", { exact: true }),
  ).toBeVisible();
  await editor
    .getByLabel("X profile URL", { exact: true })
    .fill("https://x.com/example");
  await editor.getByRole("button", { name: "Select X", exact: true }).click();
  await expect(editor.getByRole("link", { name: /Visit X/ })).toHaveAttribute(
    "href",
    "https://x.com/example",
  );
  await editor
    .getByLabel("X profile URL", { exact: true })
    .fill("javascript:alert(1)");
  await expect(editor.getByRole("link", { name: /Visit X/ })).toHaveCount(0);
  await page
    .getByRole("button", { name: "Save settings draft", exact: true })
    .click();
  await expect(
    page.getByText("Settings changed in preview memory only.", { exact: true }),
  ).toHaveCount(0);
  await editor
    .getByLabel("X profile URL", { exact: true })
    .fill("https://x.com/example");
  await page
    .getByRole("button", { name: "Save settings draft", exact: true })
    .click();
  await expect(
    page.getByText("Settings changed in preview memory only.", { exact: true }),
  ).toBeVisible();
});
test.beforeEach(async ({ page }) => {
  await page.route("**/__platform-*", (r) =>
    r.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Isolated platform test</title><style>${css}</style></head><body><div id="root"></div><script>${script.replace(/<\/script/gi, "<\\/script")}</script></body></html>`,
    }),
  );
});

test("analytics displays real response totals and handles refresh failure", async ({
  page,
}) => {
  let fail = false;
  await page.route("**/api/admin/analytics", (r) =>
    fail
      ? r.fulfill({ status: 503, json: { error: "Unavailable" } })
      : r.fulfill({
          json: {
            startedAt: "2026-12-01T12:00:00Z",
            today: { visitors: 9, visits: 12, views: 25, clicks: 3 },
            allTime: { visitors: 60, visits: 80, views: 150, clicks: 18 },
            days: [
              {
                day: "2026-12-01",
                visitors: 9,
                visits: 12,
                views: 25,
                clicks: 3,
              },
            ],
            apps: [
              {
                appId: "checkmate",
                platform: "android",
                today: 3,
                allTime: 18,
              },
            ],
            sources: [
              {
                source: "google",
                todayVisitors: 9,
                allTimeVisitors: 60,
                todayViews: 25,
                allTimeViews: 150,
                todayClicks: 3,
                allTimeClicks: 18,
              },
            ],
            pages: [{ path: "/", today: 25, allTime: 150 }],
          },
        }),
  );
  await page.goto("/__platform-analytics");
  await expect(
    page.getByRole("heading", { name: "Traffic & downloads" }),
  ).toBeVisible();
  await expect(
    page.locator(".analytics-metric").filter({ hasText: "Unique visitors" }),
  ).toContainText("60");
  await expect(
    page
      .getByRole("row")
      .filter({ hasText: "Checkmate" })
      .filter({ hasText: "Android" }),
  ).toContainText("Android");
  await expect(
    page.getByRole("row").filter({ hasText: "Google" }),
  ).toContainText("150");
  fail = true;
  await page.getByRole("button", { name: "Refresh statistics" }).click();
  await expect(page.getByRole("alert")).toContainText("could not be loaded");
  fail = false;
  await page.getByRole("button", { name: "Refresh statistics" }).click();
  await expect(page.getByRole("alert")).toHaveCount(0);
});

test("analytics endpoint rejects anonymous statistics access", async ({
  request,
}) => {
  expect((await request.get("/api/admin/analytics")).status()).toBe(403);
  expect(
    (
      await request.post("/api/analytics", {
        headers: { origin: "https://evil.example" },
        data: {},
      })
    ).status(),
  ).toBe(403);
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
  await expect(page.locator(".admin-status")).toContainText("memory");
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
for (const name of [
  "Product showcase",
  "Coming soon",
  "Editorial story",
  "Compact overview",
]) {
  test(`template ${name} creates an editable draft`, async ({ page }) => {
    await page.goto("/__platform-admin");
    await page
      .getByRole("button", { name: "Page templates", exact: true })
      .click();
    const use = page.getByRole("button", { name: `Use ${name}`, exact: true });
    await expect(use).toBeDisabled();
    await page
      .getByLabel("New page name", { exact: true })
      .fill("Template test");
    await use.click();
    await expect(
      page.getByLabel("Application name", { exact: true }),
    ).toHaveValue("Template test");
    await page
      .getByLabel("Application name", { exact: true })
      .fill("Customised template");
    await expect(
      page
        .frameLocator('iframe[title="Live application preview"]')
        .locator(".application-hero h2"),
    ).toHaveText("Customised template");
    await page
      .getByRole("button", { name: "Save draft", exact: true })
      .first()
      .click();
    await expect(page.locator(".admin-status")).toContainText("memory");
    await expect(
      page.getByRole("button", { name: "Publish changes", exact: true }),
    ).toBeDisabled();
  });
}
test("website preview includes public chrome and responsive viewport controls", async ({
  page,
  isMobile,
}) => {
  await page.goto("/__platform-admin");
  await page.getByRole("button", { name: "Edit", exact: true }).first().click();
  if (isMobile)
    await page
      .getByRole("button", { name: "Show live preview", exact: true })
      .click();
  const frame = page.frameLocator('iframe[title="Live application preview"]');
  await expect(frame.locator(".site-header")).toBeVisible();
  await expect(frame.locator(".site-footer")).toHaveCount(1);
  await expect(
    frame.getByRole("navigation", { name: "Breadcrumb" }),
  ).toBeVisible();
  for (const [label, width, height] of [
    ["Mobile", "390px", "844px"],
    ["Tablet", "768px", "1024px"],
    ["Desktop", "1200px", "800px"],
  ]) {
    await page.getByRole("button", { name: label, exact: true }).click();
    await expect(
      page.locator('iframe[title="Live application preview"]'),
    ).toHaveCSS("width", width);
    await expect(
      page.locator('iframe[title="Live application preview"]'),
    ).toHaveCSS("height", height);
    await expect(
      page.getByRole("button", { name: label, exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect
      .poll(async () =>
        page.locator(".preview-viewport").evaluate((element) => {
          const outer = element.getBoundingClientRect();
          const inner = element
            .querySelector("iframe")!
            .getBoundingClientRect();
          return inner.left >= outer.left - 1 && inner.right <= outer.right + 1;
        }),
      )
      .toBe(true);
  }
  await frame
    .getByRole("link", { name: "Youtility Software home" })
    .first()
    .click();
  await expect(frame.locator(".application-hero h2")).toBeVisible();
});

test("admin screenshot carousel settings can be edited and saved", async ({
  page,
}) => {
  await page.goto("/__platform-admin");
  await page.getByRole("button", { name: "Edit", exact: true }).first().click();
  await page.getByRole("tab", { name: "Media", exact: true }).click();
  await page
    .getByLabel("Screenshot presentation", { exact: true })
    .selectOption("store");
  await page
    .getByLabel("Screenshot aspect ratio", { exact: true })
    .selectOption("16:9");
  await page
    .getByRole("button", { name: "Save draft", exact: true })
    .first()
    .click();
  await expect(page.locator(".admin-status")).toContainText("memory");
  await expect(
    page.getByLabel("Screenshot presentation", { exact: true }),
  ).toHaveValue("store");
  await expect(
    page.getByLabel("Screenshot aspect ratio", { exact: true }),
  ).toHaveValue("16:9");
});

test("placeholder reviews are explicitly labelled in the private preview", async ({
  page,
}) => {
  await page.goto("/__platform-samples");
  await page.getByRole("tab", { name: "Reviews", exact: true }).click();
  await expect(page.locator(".review-bubble")).toHaveCount(1);
  await expect(page.locator(".review-bubble")).toContainText(
    "Sample · not a customer review",
  );
  await expect(page.locator(".section-disclaimer")).toContainText(
    "will not be published",
  );
  await expect(
    page.locator('.review-rating svg[fill="currentColor"]'),
  ).toHaveCount(5);
});

test("admin email code flow handles delivery, invalid codes and resend errors", async ({
  page,
}) => {
  const requests: Record<string, string>[] = [];
  let resendFailure = false;
  await page.route("**/api/admin/auth", (route) => {
    const body = route.request().postDataJSON();
    requests.push(body);
    return route.fulfill({
      status: body.action === "verify" ? 401 : resendFailure ? 429 : 200,
      json:
        body.action === "verify"
          ? { error: "The code is invalid or expired." }
          : resendFailure
            ? { error: "Please wait a minute." }
            : { ok: true },
    });
  });
  await page.goto("/__platform-login");
  await expect(page.locator('input[type="password"]')).toHaveCount(0);
  await page
    .getByRole("button", { name: "Send sign-in code", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("Code sent");
  await page.getByLabel("One-time code", { exact: true }).fill("123456");
  await page
    .getByRole("button", { name: "Verify and sign in", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("invalid or expired");
  resendFailure = true;
  await page.getByRole("button", { name: "Resend code", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("wait a minute");
  expect(requests).toEqual([
    { action: "request" },
    { action: "verify", token: "123456" },
    { action: "request" },
  ]);
});

test("message templates support targeting previews, drafts, publication and recall", async ({
  page,
}) => {
  let record: Record<string, unknown> | null = null;
  await page.route("**/api/admin/campaigns", async (route) => {
    if (route.request().method() === "GET")
      return route.fulfill({ json: { items: record ? [record] : [] } });
    const doc = route.request().postDataJSON();
    record = {
      id: doc.id,
      draft: { ...doc, revision: doc.revision + 1 },
      revision: doc.revision + 1,
      published:
        doc.status === "active"
          ? doc
          : doc.status === "recalled"
            ? null
            : (record?.published ?? null),
      updated_at: new Date().toISOString(),
    };
    return route.fulfill({ json: { item: record } });
  });
  await page.route("**/api/admin/analytics", (r) =>
    r.fulfill({ json: { messages: [] } }),
  );
  await page.goto("/__platform-campaigns");
  const frame = page.frameLocator('iframe[title="Live application preview"]');
  await page.getByRole("button", { name: "Welcome", exact: true }).click();
  await page.getByLabel("Title", { exact: true }).fill("Test announcement");
  await page
    .getByLabel(
      "Countries (two-letter codes, comma separated; empty = everyone)",
    )
    .fill("GB");
  await page.getByLabel("Preview country", { exact: true }).fill("US");
  await expect(
    page.getByText("This visitor does not match the targeting.", {
      exact: true,
    }),
  ).toBeVisible();
  await page.getByLabel("Preview country", { exact: true }).fill("GB");
  await expect(
    frame.getByRole("region", { name: "Website message" }),
  ).toBeVisible();
  await page
    .locator('iframe[title="Live application preview"]')
    .scrollIntoViewIfNeeded();
  await frame
    .getByRole("button", { name: "Dismiss message", exact: true })
    .click();
  await expect(
    frame.getByRole("region", { name: "Website message" }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Show preview message" }).click();
  await expect(
    frame.getByRole("region", { name: "Website message" }),
  ).toBeVisible();
  const targets = page.getByLabel(
    "Countries (two-letter codes, comma separated; empty = everyone)",
  );
  await targets.press("End");
  await targets.pressSequentially(", US");
  await expect(targets).toHaveValue("GB, US");
  await page.getByLabel("Preview country", { exact: true }).fill("US");
  await expect(
    frame.getByRole("region", { name: "Website message" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Save message draft", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("Draft saved");
  await page
    .getByRole("button", { name: "Publish message", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("Message published");
  await page
    .getByRole("button", { name: "Recall message", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("Recalled");
  await page
    .getByRole("button", { name: "Resend as new draft", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Recall message", exact: true }),
  ).toBeDisabled();
});

test("visibility settings preview hides sections without publishing", async ({
  page,
}) => {
  await page.goto("/__platform-admin");
  await page
    .getByRole("button", { name: "Website settings", exact: true })
    .click();
  await expect(
    page.getByRole("checkbox", { name: "Careers", exact: true }),
  ).not.toBeChecked();
  await expect(
    page.getByRole("checkbox", { name: "About the company", exact: true }),
  ).not.toBeChecked();
  await page
    .getByRole("checkbox", { name: "Stay in the loop", exact: true })
    .check();
  await expect(page.locator(".section-preview .footer-news")).toBeVisible();
  await page
    .getByRole("checkbox", { name: "Stay in the loop", exact: true })
    .uncheck();
  await expect(page.locator(".section-preview .footer-news")).toHaveCount(0);
  await page.getByRole("checkbox", { name: "Feedback", exact: true }).uncheck();
  await page.getByRole("checkbox", { name: "Support", exact: true }).uncheck();
  await page
    .getByRole("combobox", { name: "Preview section", exact: true })
    .selectOption({
      label: "Checkmate — live page (including feedback/support)",
    });
  const preview = page.frameLocator('iframe[title="Live application preview"]');
  await expect(
    preview.getByRole("button", { name: "Overview", exact: true }),
  ).toBeVisible();
  await expect(
    preview.getByRole("button", { name: "Feedback", exact: true }),
  ).toHaveCount(0);
  await expect(
    preview.getByRole("button", { name: "Support", exact: true }),
  ).toHaveCount(0);
  await expect(preview.locator("#app-feedback, #app-support")).toHaveCount(0);
});

test("popup preview uses real app pages at all device sizes and keeps placement inside the page", async ({
  page,
}) => {
  await page.route("**/api/admin/campaigns", (r) =>
    r.fulfill({ json: { items: [] } }),
  );
  await page.route("**/api/admin/analytics", (r) =>
    r.fulfill({ json: { messages: [] } }),
  );
  const measurements: string[] = [];
  page.on("request", (r) => {
    if (/\/api\/(audience|analytics)(?:\?|$)/.test(r.url()))
      measurements.push(r.url());
  });
  await page.goto("/__platform-campaigns");
  await page.getByRole("button", { name: "Welcome", exact: true }).click();
  await page
    .getByRole("combobox", { name: "Preview page", exact: true })
    .selectOption("/products/checkmate");
  const iframe = page.locator('iframe[title="Live application preview"]');
  const frame = page.frameLocator('iframe[title="Live application preview"]');
  const popup = frame.getByRole("region", { name: "Website message" });
  await expect(
    frame.getByRole("heading", { name: "Checkmate", exact: true, level: 1 }),
  ).toHaveCount(1);
  await expect(frame.locator(".site-header")).toBeVisible();
  await expect(frame.locator(".site-footer")).toHaveCount(1);
  await expect(page.locator(".mock-phone,.message-preview")).toHaveCount(0);
  await page.getByLabel("Title", { exact: true }).fill("Updated popup preview");
  await expect(popup.getByRole("heading")).toHaveText("Updated popup preview");
  for (const [device, width, height] of [
    ["Mobile", 390, 844],
    ["Tablet", 768, 1024],
    ["Desktop", 1200, 800],
  ] as const) {
    await page.getByRole("button", { name: device, exact: true }).click();
    await expect
      .poll(() =>
        iframe.evaluate(
          (el: HTMLIFrameElement) => el.contentWindow!.innerWidth,
        ),
      )
      .toBe(width);
    for (const placement of ["center", "top", "bottom-right"]) {
      await page
        .getByRole("combobox", { name: "Placement", exact: true })
        .selectOption(placement);
      const box = await popup.evaluate((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.x, y: r.y, right: r.right, bottom: r.bottom };
      });
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(width);
      expect(box.bottom).toBeLessThanOrEqual(height);
      if (placement === "center") {
        await iframe.evaluate((el: HTMLIFrameElement) =>
          el.contentWindow!.scrollTo(0, 500),
        );
        expect(
          Math.abs(
            (await popup.evaluate((el) => el.getBoundingClientRect().y)) -
              box.y,
          ),
        ).toBeLessThan(2);
      }
    }
  }
  await page
    .getByRole("combobox", { name: "Preview page", exact: true })
    .selectOption("/products/historai");
  await expect(
    frame.getByRole("heading", { name: "HistorAI", exact: true, level: 1 }),
  ).toHaveCount(1);
  await expect(
    frame.getByRole("heading", { name: "Checkmate", exact: true, level: 1 }),
  ).toHaveCount(0);
  await page
    .getByLabel("Page paths (comma separated; empty = all public pages)", {
      exact: true,
    })
    .fill("/products/checkmate");
  await expect(popup).toHaveCount(0);
  await page
    .getByRole("combobox", { name: "Preview page", exact: true })
    .selectOption("/products/checkmate");
  await expect(popup).toBeVisible();
  await page
    .getByLabel("Page paths (comma separated; empty = all public pages)", {
      exact: true,
    })
    .fill("");
  await page
    .getByRole("combobox", { name: "Preview page", exact: true })
    .selectOption("/");
  await expect(frame.locator(".premium-hero")).toBeVisible();
  await expect(
    frame.getByRole("region", { name: "Website message" }),
  ).toBeVisible();
  expect(measurements).toEqual([]);
});

test("popup preview fullscreen and zoom preserve device layouts, draft edits and keyboard access", async ({
  page,
}) => {
  await page.route("**/api/admin/campaigns", (r) =>
    r.fulfill({ json: { items: [] } }),
  );
  await page.route("**/api/admin/analytics", (r) =>
    r.fulfill({ json: { messages: [] } }),
  );
  await page.goto("/__platform-campaigns");
  await page.getByRole("button", { name: "Welcome", exact: true }).click();
  await page
    .getByLabel("Title", { exact: true })
    .fill("Keep my unsaved message");
  const iframe = page.locator('iframe[title="Live application preview"]');
  const frame = page.frameLocator('iframe[title="Live application preview"]');
  const panel = page.getByRole("dialog", {
    name: "Live website preview",
    exact: true,
  });
  const viewport = panel.getByRole("region", {
    name: "Scrollable website preview",
    exact: true,
  });
  const zoom = panel.getByRole("combobox", {
    name: "Preview zoom",
    exact: true,
  });
  const popup = frame.getByRole("region", { name: "Website message" });
  await expect(popup.getByRole("heading")).toHaveText(
    "Keep my unsaved message",
  );
  // DOM identity and scroll survive promotion to the full-window modal.
  await iframe.evaluate((el: HTMLIFrameElement) => {
    el.dataset.identity = "original";
    el.contentDocument!.documentElement.dataset.identity = "original";
    el.contentWindow!.scrollTo(0, 400);
  });
  await panel.getByRole("button", { name: "Fullscreen", exact: true }).click();
  await expect(panel).toHaveAttribute("aria-modal", "true");
  await expect
    .poll(() => panel.evaluate((el) => el.matches(":modal")))
    .toBe(true);
  const bounds = await panel.boundingBox();
  expect(bounds!.x).toBe(0);
  expect(bounds!.y).toBe(0);
  expect(bounds!.width).toBe(page.viewportSize()!.width);
  expect(bounds!.height).toBe(page.viewportSize()!.height);
  await expect(iframe).toHaveAttribute("data-identity", "original");
  expect(
    await iframe.evaluate(
      (el: HTMLIFrameElement) =>
        el.contentDocument!.documentElement.dataset.identity,
    ),
  ).toBe("original");
  expect(
    await iframe.evaluate((el: HTMLIFrameElement) => el.contentWindow!.scrollY),
  ).toBe(400);
  for (const [device, width, height] of [
    ["Mobile", 390, 844],
    ["Tablet", 768, 1024],
    ["Desktop", 1200, 800],
  ] as const) {
    await panel.getByRole("button", { name: device, exact: true }).click();
    await panel
      .getByRole("button", { name: "Fit to screen", exact: true })
      .click();
    await expect
      .poll(async () => {
        const deviceBox = await panel.locator(".preview-device").boundingBox();
        const viewBox = await viewport.boundingBox();
        return (
          deviceBox!.width <= viewBox!.width + 1 &&
          deviceBox!.height <= viewBox!.height + 1
        );
      })
      .toBe(true);
    await panel.getByRole("button", { name: "100%", exact: true }).click();
    await expect(zoom).toHaveValue("100");
    await expect
      .poll(() =>
        iframe.evaluate((el: HTMLIFrameElement) => ({
          width: el.contentWindow!.innerWidth,
          height: el.contentWindow!.innerHeight,
        })),
      )
      .toEqual({ width, height });
    await expect
      .poll(async () => Math.round((await iframe.boundingBox())!.width))
      .toBe(width);
    await panel.getByRole("button", { name: "Zoom in", exact: true }).click();
    await expect(zoom).toHaveValue("125");
    await expect
      .poll(async () => Math.round((await iframe.boundingBox())!.width))
      .toBe(Math.round(width * 1.25));
    await panel.getByRole("button", { name: "Zoom out", exact: true }).click();
    await expect(zoom).toHaveValue("100");
    await zoom.selectOption("200");
    await expect(
      panel.getByRole("button", { name: "Zoom in", exact: true }),
    ).toBeDisabled();
    const pan = await viewport.evaluate((el) => {
      el.scrollTo(el.scrollWidth, el.scrollHeight);
      return {
        x: el.scrollLeft,
        y: el.scrollTop,
        maxX: el.scrollWidth - el.clientWidth,
        maxY: el.scrollHeight - el.clientHeight,
      };
    });
    expect(pan.x).toBe(pan.maxX);
    expect(pan.y).toBe(pan.maxY);
    expect(pan.y).toBeGreaterThan(0);
    await panel
      .getByRole("button", { name: "Exit fullscreen", exact: true })
      .focus();
    await expect(
      panel.getByRole("button", { name: "Exit fullscreen", exact: true }),
    ).toBeInViewport();
  }
  await zoom.selectOption("25");
  await expect(
    panel.getByRole("button", { name: "Zoom out", exact: true }),
  ).toBeDisabled();
  await panel
    .getByRole("button", { name: "Fit to screen", exact: true })
    .click();
  const originalViewport = page.viewportSize()!;
  await page.setViewportSize({ width: 568, height: 320 });
  await expect
    .poll(async () => {
      const deviceBox = await panel.locator(".preview-device").boundingBox();
      const viewBox = await viewport.boundingBox();
      return (
        deviceBox!.width <= viewBox!.width + 1 &&
        deviceBox!.height <= viewBox!.height + 1
      );
    })
    .toBe(true);
  await expect(
    panel.getByRole("button", { name: "Exit fullscreen", exact: true }),
  ).toBeInViewport();
  await page.setViewportSize(originalViewport);
  // Escape also works when focus is inside the app iframe.
  await popup
    .getByRole("button", { name: "Dismiss message", exact: true })
    .focus();
  await page.keyboard.press("Escape");
  await expect(panel).not.toHaveAttribute("aria-modal", "true");
  await expect(
    panel.getByRole("button", { name: "Fullscreen", exact: true }),
  ).toBeFocused();
  await expect(popup.getByRole("heading")).toHaveText(
    "Keep my unsaved message",
  );
  await expect(page.getByLabel("Title", { exact: true })).toHaveValue(
    "Keep my unsaved message",
  );
  expect(await page.evaluate(() => document.body.style.overflow)).not.toBe(
    "hidden",
  );
  await panel.getByRole("button", { name: "Fullscreen", exact: true }).click();
  await panel
    .getByRole("button", { name: "Exit fullscreen", exact: true })
    .click();
  await expect(panel).toBeVisible();
});
