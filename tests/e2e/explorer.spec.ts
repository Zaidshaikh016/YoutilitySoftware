import { test, expect } from "@playwright/test";
test("selection updates the environment, URL and application feedback together", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.locator(".premium-hero .install-badge, .premium-hero .store-links"),
  ).toHaveCount(0);
  const explorer = page.locator("#applications");
  const picker = explorer
    .getByRole("region", { name: "Application selection", exact: true })
    .first();
  await picker
    .getByRole("button", { name: "Select HistorAI", exact: true })
    .click();
  await expect(explorer).toHaveAttribute("data-active-application", "historai");
  await expect(page.locator(".premium-hero")).toHaveAttribute(
    "data-hero-application",
    "historai",
  );
  await expect(page.locator(".premium-hero .install-badge")).toHaveCount(0);
  await expect(page).toHaveURL(/app=historai/);
  await expect(explorer.locator(".application-hero h2")).toHaveText("HistorAI");
  await expect(explorer.locator(".application-environment")).toHaveAttribute(
    "data-theme-background",
    "#111111",
  );
  await expect(
    explorer.getByRole("form", { name: "HistorAI feedback" }),
  ).toHaveAttribute("data-product-id", "historai");
  await picker
    .getByRole("button", { name: "Select AstroLens", exact: true })
    .click();
  await picker
    .getByRole("button", { name: "Select VitAI", exact: true })
    .click();
  await expect(explorer.locator(".application-hero h2")).toHaveText("VitAI");
  await expect(page.locator(".premium-hero")).toHaveAttribute(
    "data-hero-application",
    "vitai",
  );
  await expect(
    explorer.getByRole("form", { name: "VitAI feedback" }),
  ).toHaveAttribute("data-product-id", "vitai");
  await expect(explorer.locator(".review-bubble")).toHaveCount(0);
});
test("persistent switcher preserves feedback drafts by application", async ({
  page,
}) => {
  await page.goto("/");
  const form = page.getByRole("form", { name: "Checkmate feedback" });
  await form.getByLabel("Subject", { exact: true }).fill("Keep this draft");
  await form
    .getByLabel("Message", { exact: true })
    .fill("This is local synthetic feedback.");
  const switcher = page.getByRole("complementary", {
    name: "Persistent application switcher",
  });
  await expect(switcher).toBeVisible();
  await switcher
    .getByRole("button", { name: "Next application in switcher" })
    .click();
  await expect(
    page
      .getByRole("form", { name: "HistorAI feedback" })
      .getByLabel("Subject", { exact: true }),
  ).toHaveValue("");
  await switcher
    .getByRole("button", { name: "Previous application in switcher" })
    .click();
  await expect(
    page
      .getByRole("form", { name: "Checkmate feedback" })
      .getByLabel("Subject", { exact: true }),
  ).toHaveValue("Keep this draft");
  await switcher.locator(".switcher-expand").click();
  await expect(switcher.locator("#expanded-applications")).toBeVisible();
  await switcher
    .getByRole("button", { name: "Select AstroLens", exact: true })
    .click();
  await expect(page.locator("#applications")).toHaveAttribute(
    "data-active-application",
    "astrolens",
  );
  await expect(switcher.locator("#expanded-applications")).toHaveCount(0);
  await page.locator(".site-footer").scrollIntoViewIfNeeded();
  await expect(switcher).not.toBeVisible();
});
test("reduced motion retains accessible content and keyboard selection", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?app=historai");
  await expect(page.locator("#applications")).toHaveAttribute(
    "data-active-application",
    "historai",
  );
  await page.locator(".application-carousel-viewport").focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#applications")).toHaveAttribute(
    "data-active-application",
    "astrolens",
  );
  await expect(page.locator(".application-hero h2")).toHaveText("AstroLens");
});
test("production admin and mutations fail closed without configuration", async ({
  page,
  request,
}) => {
  await page.goto("/admin");
  await expect(
    page.getByRole("heading", { name: "Secure setup required." }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Add application" }),
  ).toHaveCount(0);
  const response = await request.post("/api/admin/content", {
    data: { action: "publish", id: "checkmate", revision: 1 },
    headers: { Origin: "http://localhost:3000" },
  });
  expect(response.status()).toBe(403);
  const submission = await request.post("/api/forms/feedback", { data: {} });
  expect(submission.status()).toBe(503);
  const upload = await request.post("/api/admin/media", {
    headers: { Origin: "http://localhost:3000" },
  });
  expect(upload.status()).toBe(403);
});
test("capture updated desktop and mobile design", async ({ page }, info) => {
  test.skip(
    info.project.name !== "desktop-chromium",
    "Screenshots captured once",
  );
  for (const [name, width, height] of [
    ["desktop", 1440, 1000],
    ["mobile", 390, 844],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.locator(".premium-hero").waitFor();
    await page.screenshot({ path: `../youtility-${name}.png` });
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/?app=historai");
  await page.locator(".application-hero").scrollIntoViewIfNeeded();
  await page.screenshot({ path: "../youtility-explorer.png" });
});

test("VitAI features use clear monochrome tick badges", async ({ page }) => {
  await page.goto("/?app=vitai");
  const features = page.locator('[data-section="features"]');
  await expect(features.locator("svg.lucide-heart")).toHaveCount(0);
  await expect(features.locator(".feature-tick").first()).toHaveCSS(
    "background-color",
    "rgb(255, 255, 255)",
  );
  await expect(features.locator(".feature-tick svg").first()).toHaveCSS(
    "color",
    "rgb(0, 0, 0)",
  );
  await expect(
    features
      .locator("article")
      .filter({ hasText: "Activity and step tracking" })
      .locator("svg.lucide-check"),
  ).toHaveCount(1);
  await expect(
    features
      .locator("article")
      .filter({ hasText: "Hydration tracking" })
      .locator("svg.lucide-check"),
  ).toHaveCount(1);
});
