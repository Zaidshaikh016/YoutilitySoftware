import { test } from "node:test";
import assert from "node:assert/strict";
import { trustedRequestOrigin } from "../../src/lib/request-origin";
const site = "https://youtilitysoftware.com";
test("proxy requests accept only explicit public origins", () => {
  const request = (origin: string) =>
    new Request("http://localhost:10000/api/admin/auth", {
      headers: {
        origin,
        "x-forwarded-host": "evil.example",
        "x-forwarded-proto": "https",
      },
    });
  assert.equal(trustedRequestOrigin(request(site), [site]), true);
  for (const origin of [
    "https://evil.example",
    "null",
    "",
    "http://youtilitysoftware.com",
    site + ".evil.example",
    "http://localhost:10000",
  ]) {
    assert.equal(trustedRequestOrigin(request(origin), [site]), false);
  }
  assert.equal(trustedRequestOrigin(request(site), ["invalid"]), false);
});
test("direct local requests work without deployment origins", () => {
  assert.equal(
    trustedRequestOrigin(
      new Request("http://localhost:3001/api", {
        headers: { origin: "http://localhost:3001" },
      }),
      [],
    ),
    true,
  );
  assert.equal(
    trustedRequestOrigin(new Request("http://localhost:3001/api"), []),
    false,
  );
});
