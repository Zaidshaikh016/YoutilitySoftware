import { test, expect } from "@playwright/test";

test("social carousel selects profiles, keeps unavailable accounts grey and fits responsive widths", async ({
  page,
}) => {
  await page.goto("/");
  const social = page.getByRole("region", {
    name: "Social media",
    exact: true,
  });
  const choices = social.locator(".social-choice");
  await expect(choices).toHaveCount(5);
  await expect(choices).toHaveText([
    "LinkedIn",
    "Instagram",
    "TikTok",
    "X",
    "GitHub",
  ]);
  await expect(
    social.getByRole("link", { name: /Visit LinkedIn/ }),
  ).toHaveAttribute("href", "https://www.linkedin.com/in/zaid-shaikh-2000/");
  await social
    .getByRole("button", { name: "Select Instagram", exact: true })
    .click();
  await expect(
    social.getByRole("link", { name: /Visit Instagram/ }),
  ).toHaveAttribute("href", "https://www.instagram.com/_zaidshaikh024/");
  await expect(choices.nth(1)).toHaveAttribute("aria-pressed", "true");
  await social.getByRole("button", { name: "Next social profile" }).click();
  await expect(
    social.getByRole("heading", { name: "TikTok", exact: true }),
  ).toBeVisible();
  await expect(social.locator(".is-unavailable")).toHaveCount(3);
  await expect(social.getByRole("link")).toHaveCount(0);
  await expect(
    social.getByText("Not available yet", { exact: true }),
  ).toBeVisible();
  const viewport = social.getByLabel(
    "Swipe or use arrow keys to browse social profiles",
  );
  await viewport.focus();
  await page.keyboard.press("End");
  await expect(
    social.getByRole("heading", { name: "GitHub", exact: true }),
  ).toBeVisible();
  await expect(
    social.getByRole("button", { name: "Next social profile" }),
  ).toBeDisabled();
  await page.keyboard.press("Home");
  await expect(choices.nth(0)).toHaveAttribute("aria-pressed", "true");
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await social.scrollIntoViewIfNeeded();
    const bounds = await social.boundingBox();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
    const sizes = await choices.evaluateAll((buttons) =>
      buttons.map(
        (button) => button.querySelector("svg")!.getBoundingClientRect().width,
      ),
    );
    expect(sizes[0]).toBeGreaterThan(sizes[1]);
  }
});

test("social carousel swipes to the next account on touch devices", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "Real touch input uses the mobile project");
  await page.goto("/");
  const social = page.getByRole("region", {
    name: "Social media",
    exact: true,
  });
  await social.scrollIntoViewIfNeeded();
  const box = await social.locator(".social-viewport").boundingBox();
  const client = await page.context().newCDPSession(page);
  const startX = box!.x + box!.width * 0.75,
    y = box!.y + 70;
  await client.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: startX, y }],
  });
  for (let i = 1; i <= 8; i++)
    await client.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: startX - i * 18, y }],
    });
  await client.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await expect(
    social.getByRole("button", { name: "Select LinkedIn", exact: true }),
  ).toHaveAttribute("aria-pressed", "false");
});
