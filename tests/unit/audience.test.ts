import test from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { campaignSchema, matchesCampaign } from "../../src/lib/campaigns";
import { settingsSchema } from "../../src/lib/content-model";
test("message targeting excludes unknown countries, other pages, drafts and recalled messages", () => {
  const c = campaignSchema.parse({
    id: crypto.randomUUID(),
    revision: 0,
    title: "Welcome",
    body: "Hello",
    position: "center",
    countries: ["GB"],
    paths: ["/products/checkmate"],
    status: "active",
  });
  assert.equal(matchesCampaign(c, "/products/checkmate", "GB"), true);
  assert.equal(matchesCampaign(c, "/products/checkmate", null), false);
  assert.equal(matchesCampaign(c, "/", "GB"), false);
  assert.equal(
    matchesCampaign({ ...c, status: "recalled" }, "/products/checkmate", "GB"),
    false,
  );
  assert.equal(
    matchesCampaign({ ...c, status: "draft" }, "/products/checkmate", "GB"),
    false,
  );
  assert.equal(settingsSchema.parse({}).visibility.about, false);
  assert.equal(settingsSchema.parse({}).visibility.careers, false);
});
test("audience aggregates, campaign drafts and RLS stay private", async () => {
  const db = new PGlite();
  try {
    await db.exec(
      "create role anon;create role authenticated;create role service_role bypassrls;grant usage on schema public to anon,authenticated,service_role;create function public.is_website_admin() returns boolean language sql as $$select current_setting('test.admin',true)='yes'$$;",
    );
    await db.exec(
      readFileSync(
        "supabase/migrations/20261205231733_audience_campaigns.sql",
        "utf8",
      ),
    );
    await db.exec(
      "set role authenticated;set test.admin='yes';insert into website_campaigns(id,draft) values('00000000-0000-4000-8000-000000000001','{}');reset role;set role service_role;insert into website_audience_events(id,kind,path,application_id,country,visitor_id) values(gen_random_uuid(),'app_view','/','checkmate','GB','visitor'),(gen_random_uuid(),'app_view','/','checkmate','GB','visitor'),(gen_random_uuid(),'page_view','/',null,'GB','visitor');reset role;set role authenticated;set test.admin='yes';",
    );
    const data = (
      await db.query<{
        value: {
          hours: unknown[];
          appViews: { allTime: number; visitors: number }[];
          countries: { views: number }[];
        };
      }>("select website_audience_summary() value")
    ).rows[0].value;
    assert.equal(data.hours.length, 24);
    assert.equal(data.appViews[0].allTime, 2);
    assert.equal(data.appViews[0].visitors, 1);
    assert.equal(data.countries[0].views, 1);
    await db.exec("set test.admin='no'");
    assert.equal(
      (await db.query("select * from website_campaigns")).rows.length,
      0,
    );
    assert.equal(
      (await db.query("select * from website_audience_events")).rows.length,
      0,
    );
    await db.exec("reset role;set role anon");
    await assert.rejects(
      () => db.query("select * from website_campaigns"),
      /permission denied/,
    );
    await assert.rejects(
      () => db.query("select website_audience_summary()"),
      /permission denied/,
    );
  } finally {
    await db.close();
  }
});
