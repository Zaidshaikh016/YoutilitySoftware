import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
test("migrations enforce private drafts, admin publication, review privacy and revision checks", async () => {
  const db = new PGlite({ extensions: { pgcrypto } });
  try {
    await db.exec(
      `create role anon;create role authenticated;create role service_role bypassrls;create schema auth;create schema storage;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);grant usage on schema public,auth to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated;alter default privileges in schema public grant all on tables to anon,authenticated,service_role;`,
    );
    for (const file of readdirSync("supabase/migrations").sort())
      await db.exec(readFileSync(`supabase/migrations/${file}`, "utf8"));
    await db.exec(
      `insert into auth.users values('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002');insert into website_admins values('00000000-0000-0000-0000-000000000001');set role authenticated;set request.jwt.claim.sub='00000000-0000-0000-0000-000000000002';`,
    );
    assert.equal((await db.query("select * from applications")).rows.length, 0);
    await assert.rejects(
      () =>
        db.query("select save_application($1,0)", [
          JSON.stringify({ id: "test", slug: "test" }),
        ]),
      /Forbidden/,
    );
    await db.exec(
      `set request.jwt.claim.sub='00000000-0000-0000-0000-000000000001';`,
    );
    const document = {
      id: "test",
      slug: "test",
      status: "released",
      publicationStatus: "draft",
      reviews: [
        {
          applicationId: "test",
          publicationStatus: "draft",
          permissionConfirmed: true,
          text: "Private test fixture",
        },
        {
          applicationId: "test",
          publicationStatus: "published",
          permissionConfirmed: true,
          text: "Approved test fixture",
        },
        {
          applicationId: "other",
          publicationStatus: "published",
          permissionConfirmed: true,
          text: "Wrong application",
        },
      ],
    };
    await db.query("select save_application($1,0)", [JSON.stringify(document)]);
    await assert.rejects(
      () =>
        db.query("select save_application($1,99)", [JSON.stringify(document)]),
      /Revision conflict/,
    );
    await db.query("select publish_application($1,1)", ["test"]);
    await db.exec(
      `insert into website_settings(id,draft,published) values('global','{"private":"secret draft"}','{"name":"Public name"}');set role anon;`,
    );
    assert.equal((await db.query("select * from applications")).rows.length, 0);
    await assert.rejects(
      () => db.query("select draft from website_settings"),
      /permission denied/,
    );
    assert.equal(
      (await db.query("select published from website_settings")).rows.length,
      1,
    );
    const result = await db.query<{ document: typeof document }>(
      "select document from published_applications",
    );
    assert.equal(result.rows[0].document.reviews.length, 1);
    assert.equal(
      result.rows[0].document.reviews[0].text,
      "Approved test fixture",
    );
    await assert.rejects(
      () => db.query("select publish_application($1,2)", ["test"]),
      /permission denied/,
    );
    await db.exec(
      `set role authenticated;set request.jwt.claim.sub='00000000-0000-0000-0000-000000000001';`,
    );
    await assert.rejects(
      () => db.query("select delete_archived_application('test',2)"),
      /Archive before deleting/,
    );
    await db.query("select withdraw_application($1,$2)", ["test", "archived"]);
    await db.exec("set role anon");
    assert.equal(
      (await db.query("select * from published_applications")).rows.length,
      0,
    );
    assert.equal(
      (await db.query("select * from subscriptions")).rows.length,
      0,
    );
    assert.equal((await db.query("select * from submissions")).rows.length, 0);
    await assert.rejects(
      () => db.query("select delete_archived_application('test',3)"),
      /permission denied/,
    );
    await db.exec(
      "set role authenticated;set request.jwt.claim.sub='00000000-0000-0000-0000-000000000002';",
    );
    await assert.rejects(
      () => db.query("select delete_archived_application('test',3)"),
      /Forbidden/,
    );
    await db.exec(
      "set request.jwt.claim.sub='00000000-0000-0000-0000-000000000001';",
    );
    await assert.rejects(
      () => db.query("select delete_archived_application('test',99)"),
      /Revision conflict/,
    );
    await db.exec(
      "insert into subscriptions(email,scope) values('synthetic@example.com','test');",
    );
    await assert.rejects(
      () => db.query("select delete_archived_application('test',3)"),
      /private records/,
    );
    await db.exec("delete from subscriptions where scope='test';");
    await db.query("select delete_archived_application('test',3)");
    assert.equal((await db.query("select * from applications")).rows.length, 0);
    assert.equal(
      (await db.query("select * from application_versions")).rows.length,
      0,
    );
    await assert.rejects(
      () => db.query("select bootstrap_website('[]','{}')"),
      /permission denied/,
    );
    await db.exec("delete from website_settings;set role service_role;");
    await assert.rejects(
      () =>
        db.query("select bootstrap_website($1,$2)", [
          JSON.stringify([{ id: "duplicate" }, { id: "duplicate" }]),
          "{}",
        ]),
      /duplicate key/,
    );
    assert.equal((await db.query("select * from applications")).rows.length, 0);
    await db.query("select bootstrap_website($1,$2)", [
      JSON.stringify([document]),
      JSON.stringify({ name: "Test website" }),
    ]);
    assert.equal((await db.query("select * from applications")).rows.length, 1);
    assert.equal(
      (await db.query("select * from published_applications")).rows.length,
      0,
    );
    await assert.rejects(
      () => db.query("select bootstrap_website('[]','{}')"),
      /already exists/,
    );
    await db.exec("reset role");
    const buckets = await db.query<{ public: boolean }>(
      "select public from storage.buckets",
    );
    assert.ok(buckets.rows.every((r) => !r.public));
  } finally {
    await db.close();
  }
});
