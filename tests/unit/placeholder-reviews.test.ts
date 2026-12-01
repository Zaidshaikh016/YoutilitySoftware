import { test } from "node:test";
import assert from "node:assert/strict";
import { reviewSchema, reviewVisible } from "../../src/lib/content-model";
import { appSchema } from "../../src/lib/schemas";
import apps from "../../src/content/apps.json";
const sample = reviewSchema.parse({
  id: "sample-1",
  applicationId: "checkmate",
  username: "Design sample",
  text: "Placeholder only",
  source: "Design placeholder",
  rating: 5,
  isPlaceholder: true,
  featured: true,
});
test("sample reviews are visible only in matching private previews", () => {
  assert.equal(reviewVisible(sample, "checkmate", true), true);
  assert.equal(reviewVisible(sample, "checkmate"), false);
  assert.equal(reviewVisible(sample, "other", true), false);
  assert.equal(
    reviewVisible(
      { ...sample, publicationStatus: "published", permissionConfirmed: true },
      "checkmate",
    ),
    false,
  );
});
test("sample reviews cannot be approved or published", () => {
  for (const bad of [
    { ...sample, permissionConfirmed: true },
    { ...sample, publicationStatus: "published" },
  ])
    assert.equal(
      appSchema.safeParse({ ...apps[0], reviews: [bad] }).success,
      false,
    );
  assert.ok(appSchema.safeParse({ ...apps[0], reviews: [sample] }).success);
});
