import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { analyticsEventSchema } from "../../src/lib/analytics";
test("analytics rejects sensitive paths and malformed event dimensions", () => {
  const base = { id: crypto.randomUUID(), kind: "page_view", path: "/" };
  assert.ok(analyticsEventSchema.safeParse(base).success);
  for (const path of [
    "/?email=private@example.com",
    "/reset#token",
    "https://evil.example",
    "/../../admin",
  ])
    assert.equal(
      analyticsEventSchema.safeParse({ ...base, path }).success,
      false,
    );
  assert.equal(
    analyticsEventSchema.safeParse({ ...base, kind: "install_click" }).success,
    false,
  );
  assert.equal(
    analyticsEventSchema.safeParse({ ...base, created_at: "2000-01-01" })
      .success,
    false,
  );
});
test("analytics totals, London dates, idempotency and access boundaries", async () => {
  const db = new PGlite();
  try {
    await db.exec(
      `create role anon; create role authenticated; create role service_role bypassrls; grant usage on schema public to anon,authenticated,service_role; create function public.is_website_admin() returns boolean language sql as $$ select current_setting('test.admin',true)='yes' $$;`,
    );
    await db.exec(
      readFileSync(
        "supabase/migrations/20261201215122_website_analytics.sql",
        "utf8",
      ),
    );
    await db.exec(
      `set role service_role; insert into website_analytics_events(id,kind,path,new_visit) values ('00000000-0000-4000-8000-000000000001','page_view','/',true); insert into website_analytics_events(id,kind,path,new_visit) values ('00000000-0000-4000-8000-000000000001','page_view','/',true) on conflict(id) do nothing; insert into website_analytics_events(id,kind,path,application_id,platform) values ('00000000-0000-4000-8000-000000000002','install_click','/','checkmate','ios'); reset role; insert into website_analytics_events(id,created_at,kind,path,new_visit) values ('00000000-0000-4000-8000-000000000003', now()-interval '2 days','page_view','/about',true); set role authenticated; set test.admin='yes';`,
    );
    const result = (
      await db.query<{
        value: {
          today: object;
          allTime: object;
          days: unknown[];
          apps: unknown[];
        };
      }>("select website_analytics_summary() as value")
    ).rows[0].value;
    assert.deepEqual(result.today, { views: 1, visits: 1, clicks: 1 });
    assert.deepEqual(result.allTime, { views: 2, visits: 2, clicks: 1 });
    assert.equal(result.days.length, 30);
    assert.deepEqual(result.apps, [
      { appId: "checkmate", platform: "ios", today: 1, allTime: 1 },
    ]);
    await assert.rejects(
      () =>
        db.exec(
          "insert into website_analytics_events(id,kind,path) values(gen_random_uuid(),'page_view','/')",
        ),
      /permission denied/,
    );
    await db.exec("set test.admin='no'");
    assert.equal(
      (await db.query("select * from website_analytics_events")).rows.length,
      0,
    );
    await db.exec("reset role; set role anon");
    await assert.rejects(
      () => db.query("select website_analytics_summary()"),
      /permission denied/,
    );
    await assert.rejects(
      () => db.query("select * from website_analytics_events"),
      /permission denied/,
    );
    await db.exec("reset role");
    const dates = await db.query<{ day: string }>(
      "select to_char('2026-06-01 23:30:00+00'::timestamptz at time zone 'Europe/London','YYYY-MM-DD') as day",
    );
    assert.equal(dates.rows[0].day, "2026-06-02");
    await db.exec(
      readFileSync(
        "supabase/migrations/20261202040636_unique_visitors.sql",
        "utf8",
      ),
    );
    await db.exec(
      `insert into website_analytics_events(id,kind,path,visitor_id) values(gen_random_uuid(),'page_view','/',repeat('a',64)),(gen_random_uuid(),'page_view','/',repeat('a',64)),(gen_random_uuid(),'page_view','/',repeat('b',64)); insert into website_analytics_events(id,kind,path,visitor_id,created_at) values(gen_random_uuid(),'page_view','/',repeat('a',64), now()-interval '2 days'); set role authenticated; set test.admin='yes';`,
    );
    const unique = (
      await db.query<{
        value: {
          today: { visitors: number; views: number };
          allTime: { visitors: number; views: number };
          days: { visitors: number }[];
        };
      }>("select website_analytics_summary() as value")
    ).rows[0].value;
    assert.equal(unique.today.visitors, 2);
    assert.equal(unique.allTime.visitors, 2);
    assert.equal(unique.today.views, 4);
    assert.equal(unique.allTime.views, 6);
    assert.equal(
      unique.days.reduce((sum, d) => sum + d.visitors, 0),
      3,
    );
    await db.exec("reset role");
    await db.exec(
      readFileSync(
        "supabase/migrations/20261205211758_traffic_sources.sql",
        "utf8",
      ),
    );
    await db.exec(
      "insert into website_analytics_events(id,kind,path,visitor_id,source) values(gen_random_uuid(),'page_view','/',repeat('c',64),'google'),(gen_random_uuid(),'page_view','/',repeat('c',64),'google'); insert into website_analytics_events(id,kind,path,source,application_id,platform) values(gen_random_uuid(),'install_click','/','google','checkmate','android'); set role authenticated; set test.admin='yes';",
    );
    const sources = (
      await db.query<{
        value: {
          sources: {
            source: string;
            allTimeVisitors: number;
            allTimeViews: number;
            allTimeClicks: number;
          }[];
        };
      }>("select website_analytics_summary() as value")
    ).rows[0].value.sources;
    assert.equal(
      sources.find((s) => s.source === "google")?.allTimeVisitors,
      1,
    );
    assert.equal(sources.find((s) => s.source === "google")?.allTimeViews, 2);
    assert.equal(sources.find((s) => s.source === "google")?.allTimeClicks, 1);
    assert.equal(sources.find((s) => s.source === "unknown")?.allTimeViews, 6);
    await db.exec("set test.admin='no'");
    assert.deepEqual(
      (
        await db.query<{ value: { sources: unknown[] } }>(
          "select website_analytics_summary() as value",
        )
      ).rows[0].value.sources,
      [],
    );
  } finally {
    await db.close();
  }
});
