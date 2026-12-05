import test from "node:test";
import assert from "node:assert/strict";
import {
  trafficSource,
  forgetTrafficSource,
} from "../../src/lib/traffic-source";
import { analyticsEventSchema } from "../../src/lib/analytics";
test("traffic source classification strips sensitive URLs and prevents domain spoofing", () => {
  const url = "https://youtilitysoftware.com/";
  for (const [ref, source] of [
    ["https://www.google.co.uk/search?q=secret", "google"],
    ["https://l.facebook.com/private?token=secret", "facebook"],
    ["https://t.co/example", "x"],
    ["https://google.com.evil.example/", "other_website"],
    ["https://youtilitysoftware.com/about", "direct"],
    ["", "direct"],
    ["broken", "direct"],
  ])
    assert.equal(trafficSource(ref, url), source);
  assert.equal(
    trafficSource("", url + "?utm_source=instagram&utm_campaign=private"),
    "instagram",
  );
  assert.equal(
    trafficSource(
      "",
      url + "?utm_source=secret-email@example.com&utm_medium=social",
    ),
    "other_social",
  );
  assert.equal(
    trafficSource("", url + "?utm_source=__proto__"),
    "other_campaign",
  );
  assert.equal(
    analyticsEventSchema.safeParse({
      id: crypto.randomUUID(),
      kind: "page_view",
      path: "/",
      source: "https://private.example/",
    }).success,
    false,
  );
});
test("source persists across refresh and internal navigation only with consent storage", () => {
  const data = new Map<string, string>();
  const storage = {
    getItem: (k: string) => data.get(k) || null,
    setItem: (k: string, v: string) => {
      data.set(k, v);
    },
    removeItem: (k: string) => {
      data.delete(k);
    },
  };
  assert.equal(
    trafficSource(
      "https://google.com/",
      "https://youtilitysoftware.com/",
      storage,
    ),
    "google",
  );
  assert.equal(
    trafficSource(
      "https://youtilitysoftware.com/",
      "https://youtilitysoftware.com/products/checkmate",
      storage,
    ),
    "google",
  );
  assert.equal(
    trafficSource(
      "https://instagram.com/",
      "https://youtilitysoftware.com/",
      storage,
    ),
    "instagram",
  );
  forgetTrafficSource(storage);
  assert.equal(
    trafficSource("", "https://youtilitysoftware.com/", storage),
    "direct",
  );
});
