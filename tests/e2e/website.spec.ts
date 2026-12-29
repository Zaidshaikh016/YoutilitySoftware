import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("public pages fit phone, tablet and wide desktop widths", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-chromium",
    "Viewport matrix runs once",
  );
  for (const width of [320, 768, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of [
      "/",
      "/products",
      "/products/checkmate",
      "/contact",
      "/careers/apply",
    ]) {
      await page.goto(route);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${route} at ${width}px`,
      ).toBe(true);
    }
  }
});
test("homepage, carousel and responsive layout", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Building software.",
  );
  const carousel = page.getByRole("region", {
    name: "Application selection",
    exact: true,
  });
  await carousel.getByRole("button", { name: "Next application" }).click();
  await expect(
    carousel.getByRole("button", { name: "Previous application" }),
  ).toBeEnabled();
  const viewport = carousel.locator(".application-carousel-viewport");
  await viewport.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(
    carousel.getByRole("button", { name: "Previous application" }),
  ).toBeDisabled();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("footer sign-in opens the hosted Checkmate Command Centre", async ({
  page,
}) => {
  const centre = "https://checkmate-command-centre.vercel.app/";
  await page.route(centre, (route) => route.fulfill({ body: "Command Centre" }));
  await page.goto("/");
  const link = page.getByRole("contentinfo").getByRole("link", {
    name: "Sign in to Checkmate Command Centre",
  });
  await expect(link).toHaveAttribute("href", "/sign-in");
  await link.click();
  await expect(page).toHaveURL(centre);
  const redirect = await page.request.get("/sign-in?source=footer", {
    maxRedirects: 0,
  });
  expect(redirect.status()).toBe(302);
  expect(redirect.headers().location).toBe(centre);
});
test("navigation works on desktop and mobile", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) {
    await page.getByRole("button", { name: "Open menu" }).click();
    await page
      .getByRole("navigation", { name: "Mobile navigation" })
      .getByRole("link", { name: "Contact", exact: true })
      .click();
  } else
    await page
      .getByRole("navigation", { name: "Main navigation" })
      .getByRole("link", { name: "Contact", exact: true })
      .click();
  await expect(page).toHaveURL("/contact");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});
test("directory searches, combines filters and resets empty results", async ({
  page,
}) => {
  await page.goto("/products");
  await page.getByRole("textbox", { name: "Search products" }).fill("HistorAI");
  await expect(page.locator(".product-grid .app-card")).toHaveCount(1);
  await page.getByLabel("Platform", { exact: true }).selectOption("ios");
  await expect(page.getByText("No products found.")).toBeVisible();
  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(page.locator(".product-grid .app-card")).toHaveCount(6);
  await page.getByLabel("Status", { exact: true }).selectOption("coming-soon");
  await expect(page.locator(".product-grid .app-card")).toHaveCount(2);
});
test("dynamic product pages show honest availability and missing images", async ({
  page,
}) => {
  for (const slug of [
    "checkmate",
    "historai",
    "astrolens",
    "vitai",
    "picture-perfect",
    "tempochat",
  ]) {
    await page.goto(`/products/${slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText("Real screens. Coming soon.")).toBeVisible();
    await expect(
      page.locator('a[href*="play.google"],a[href*="apps.apple"]'),
    ).toHaveCount(0);
  }
  await page.goto("/products/not-a-product");
  await expect(
    page.getByRole("heading", { name: "A different direction." }),
  ).toBeVisible();
});
test("forms validate locally and never claim successful submission", async ({
  page,
}) => {
  await page.goto("/contact");
  const form = page.getByRole("form", { name: "contact form preview" });
  await form.getByRole("button", { name: "Check details locally" }).click();
  await expect(form.getByText("Enter your full name")).toBeVisible();
  await form.getByLabel("Full name", { exact: true }).fill("Test Person");
  await form
    .getByLabel("Email address", { exact: true })
    .fill("test@example.com");
  await form.getByLabel("Enquiry category").selectOption("Partnerships");
  await form.getByLabel("Subject", { exact: true }).fill("A partnership");
  await form
    .getByLabel("Message", { exact: true })
    .fill("We would like to discuss a potential partnership.");
  await form.getByRole("checkbox").check();
  const posts: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST") posts.push(request.url());
  });
  await form.getByRole("button", { name: "Check details locally" }).click();
  await expect(form.getByRole("status")).toContainText(
    "Nothing was sent or saved",
  );
  expect(posts).toEqual([]);
});
test("interest remains product-specific and marketing requires consent", async ({
  page,
}) => {
  await page.goto("/products/vitai");
  const interest = page.getByRole("form", { name: "interest form preview" });
  await interest
    .getByLabel("Email address", { exact: true })
    .fill("test@example.com");
  await interest.getByRole("button", { name: "Check details locally" }).click();
  await expect(
    interest.getByText("Please acknowledge the privacy notice"),
  ).toBeVisible();
  await expect(
    page.getByRole("form", { name: "subscribe form preview" }),
  ).toHaveCount(0);
});
test("hidden careers and company routes are locked", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.locator(
      'a[href="/careers"], a[href="/about"], .career-band, .company-section',
    ),
  ).toHaveCount(0);
  for (const path of ["/about", "/careers", "/careers/apply"]) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
  }
});

test("core pages pass automated accessibility checks", async ({ page }) => {
  for (const path of [
    "/",
    "/products",
    "/products/historai",
    "/contact",
    "/careers/apply",
  ]) {
    await page.goto(path);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(
      result.violations,
      `${path}: ${JSON.stringify(result.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })))}`,
    ).toEqual([]);
  }
});
test("security headers and no-config indexing guard", async ({ request }) => {
  const response = await request.get("/");
  expect(response.headers()["x-content-type-options"]).toBe("nosniff");
  expect(response.headers()["content-security-policy"]).toContain(
    "frame-ancestors 'none'",
  );
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toContain("Disallow: /");
});

test("production domain aliases preserve paths and admin responses are not indexable", async ({
  request,
}) => {
  for (const host of [
    "youtilitysoftware.co.uk",
    "www.youtilitysoftware.co.uk",
    "www.youtilitysoftware.com",
  ]) {
    const response = await request.get("/products/checkmate?source=domain", {
      headers: { host },
      maxRedirects: 0,
    });
    expect(response.status()).toBe(308);
    expect(response.headers().location).toBe(
      "https://youtilitysoftware.com/products/checkmate?source=domain",
    );
  }
  const admin = await request.get("/admin");
  expect(admin.headers()["x-robots-tag"]).toContain("noindex");
  expect(admin.headers()["cache-control"]).toContain("no-store");
  const denied = await request.post("/api/admin/video", { data: {} });
  expect(denied.status()).toBe(403);
  expect(denied.headers()["cache-control"]).toContain("no-store");
});

test("header stays flush with the viewport and section navigation has no gap", async ({
  page,
}) => {
  for (const [width, height] of [
    [390, 844],
    [768, 1024],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto("/products/checkmate");
    const header = page.locator(".site-header");
    const nav = page.locator(".application-section-nav");
    expect((await header.boundingBox())!.y).toBe(0);
    await nav.evaluate((e) =>
      window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY + 100),
    );
    await expect
      .poll(async () => Math.round((await header.boundingBox())!.y))
      .toBe(0);
    await expect
      .poll(async () => {
        const h = await header.boundingBox();
        const n = await nav.boundingBox();
        return Math.round(n!.y - h!.y - h!.height);
      })
      .toBe(0);
  }
});
