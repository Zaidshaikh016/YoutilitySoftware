import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { chromium, expect } from "@playwright/test";
import { pageTemplates } from "../src/lib/page-templates";
async function main() {
  if (process.env.LIVE_TEMPLATE_TEST_APPROVED !== "true")
    throw Error(
      "Set LIVE_TEMPLATE_TEST_APPROVED=true to authorize temporary save/publish/delete tests in the dedicated website project.",
    );
  const url = process.env.SUPABASE_URL!,
    key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  if (!url.includes("wgjnnxorzvlncsihadzn"))
    throw Error("Wrong test destination");
  const service = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const anon = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const link = await service.auth.admin.generateLink({
    type: "magiclink",
    email: "youtilitysoftware@gmail.com",
  });
  if (link.error) throw Error(link.error.message);
  const jar = new Map<string, string>();
  const auth = createServerClient(url, key, {
    cookies: {
      getAll: () => [...jar].map(([name, value]) => ({ name, value })),
      setAll: (values) => values.forEach((v) => jar.set(v.name, v.value)),
    },
  });
  const session = await auth.auth.verifyOtp({
    type: "magiclink",
    token_hash: link.data.properties.hashed_token,
  });
  if (session.error) throw Error(session.error.message);
  const browser = await chromium.launch({ channel: "chrome" });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  });
  await context.addCookies(
    [...jar].map(([name, value]) => ({
      name,
      value,
      domain: "localhost",
      path: "/",
      httpOnly: true,
      sameSite: "Lax" as const,
    })),
  );
  const page = await context.newPage();
  page.setDefaultTimeout(60000);
  const ids: string[] = [];
  try {
    for (const t of pageTemplates) {
      console.log("Opening authenticated admin");
      await page.goto("http://localhost:3000/admin", {
        waitUntil: "domcontentloaded",
      });
      await expect(async () => {
        if (
          !(await page.getByLabel("New page name", { exact: true }).isVisible())
        )
          await page
            .getByRole("button", { name: "Page templates", exact: true })
            .click();
        await expect(
          page.getByLabel("New page name", { exact: true }),
        ).toBeVisible({ timeout: 1500 });
      }).toPass({ timeout: 20000 });
      console.log("Template library opened");
      const name = `QA temporary ${t.id} ${Date.now()}`;
      await page.getByLabel("New page name", { exact: true }).fill(name);
      await page
        .getByRole("button", { name: `Use ${t.name}`, exact: true })
        .click();
      const preview = page.frameLocator(
        'iframe[title="Live application preview"]',
      );
      await expect(preview.locator(".site-header")).toBeVisible();
      await expect(preview.locator(".site-footer")).toHaveCount(1);
      await expect(preview.locator(".application-hero h2")).toHaveText(name);
      await page
        .getByRole("button", { name: "Save draft", exact: true })
        .first()
        .click();
      await expect(page.getByRole("status")).toContainText(
        "Draft saved privately.",
      );
      const found = await service
        .from("applications")
        .select("id,draft,revision")
        .eq("draft->>name", name)
        .single();
      if (found.error) throw Error(found.error.message);
      const row = found.data;
      ids.push(row.id);
      let pub = await anon
        .from("published_applications")
        .select("id")
        .eq("id", row.id);
      expect(pub.data).toHaveLength(0);
      await page
        .getByRole("button", { name: "Publish changes", exact: true })
        .click();
      await expect(page.getByRole("status")).toContainText("Published.");
      pub = await anon
        .from("published_applications")
        .select("id")
        .eq("id", row.id);
      expect(pub.data).toHaveLength(1);
      const publicPage = await context.newPage();
      await publicPage.goto(`http://localhost:3000/products/${row.draft.slug}`);
      await expect(publicPage.locator(".application-hero h2")).toHaveText(name);
      await publicPage.close();
      await page
        .getByLabel("Application name", { exact: true })
        .fill(name + " revised");
      await page
        .getByRole("button", { name: "Save draft", exact: true })
        .first()
        .click();
      await expect(page.getByRole("status")).toContainText(
        "Draft saved privately.",
      );
      const published = await anon
        .from("published_applications")
        .select("document")
        .eq("id", row.id)
        .single();
      expect(published.data?.document.name).toBe(name);
      const conflict = await context.request.post(
        "http://localhost:3000/api/admin/content",
        {
          headers: { Origin: "http://localhost:3000" },
          data: { action: "save", document: row.draft, revision: 1 },
        },
      );
      expect(conflict.status()).toBe(409);
      console.log(
        `PASS ${t.id}: editor preview, save, private draft, publish, public route, unpublished edit isolation, stale revision rejection`,
      );
    }
  } finally {
    for (const id of ids) {
      const withdraw = await context.request.post(
        "http://localhost:3000/api/admin/content",
        {
          headers: { Origin: "http://localhost:3000" },
          data: { action: "withdraw", id, state: "archived" },
        },
      );
      expect(withdraw.ok()).toBeTruthy();
      const row = await service
        .from("applications")
        .select("revision")
        .eq("id", id)
        .single();
      const del = await context.request.post(
        "http://localhost:3000/api/admin/content",
        {
          headers: { Origin: "http://localhost:3000" },
          data: {
            action: "delete-application",
            id,
            revision: row.data?.revision,
          },
        },
      );
      expect(del.ok()).toBeTruthy();
      const absent = await anon
        .from("published_applications")
        .select("id")
        .eq("id", id);
      expect(absent.data).toHaveLength(0);
    }
    await auth.auth.signOut({ scope: "local" });
    await browser.close();
    console.log("Temporary content removed; test session signed out.");
  }
}
main().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
