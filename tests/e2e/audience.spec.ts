import { test, expect } from "@playwright/test";
test("messages display once, dismiss and respect recall on open pages", async ({
  page,
}) => {
  let active = true;
  const message = {
    id: "00000000-0000-4000-8000-000000000099",
    revision: 1,
    title: "A test message",
    body: "Preview only",
    position: "center",
    countries: [],
    paths: [],
    status: "active",
  };
  await page.route("**/api/audience?*", (r) =>
    r.fulfill({ json: { messages: active ? [message] : [], country: "GB" } }),
  );
  await page.goto("/");
  await expect(
    page.getByRole("region", { name: "Website message" }),
  ).toBeVisible();
  active = false;
  await expect(
    page.getByRole("region", { name: "Website message" }),
  ).toHaveCount(0, { timeout: 18000 });
  active = true;
  await page.reload();
  await expect(
    page.getByRole("region", { name: "Website message" }),
  ).toHaveCount(0);
});
