import test from "node:test";
import assert from "node:assert/strict";
import {
  themeSchema,
  contrastRatio,
  mediaPath,
  reviewSchema,
} from "../../src/lib/content-model";
import { resolveTheme, backgroundStyle } from "../../src/lib/theme";
test("theme schema rejects CSS injection and out of range appearance values", () => {
  assert.equal(
    themeSchema.safeParse({ background: "red;display:none" }).success,
    false,
  );
  assert.equal(themeSchema.safeParse({ blur: 999 }).success, false);
  assert.equal(mediaPath.safeParse("/../../secret.svg").success, false);
  assert.equal(
    mediaPath.safeParse("https://evil.test/image.svg").success,
    false,
  );
});
test("themes inherit defaults and support validated background modes", () => {
  const base = themeSchema.parse({ background: "#123456" });
  assert.equal(resolveTheme({}, base).background, "#123456");
  assert.match(
    String(
      backgroundStyle(resolveTheme({ backgroundType: "gradient" }, base))
        .backgroundImage,
    ),
    /^linear-gradient/,
  );
  assert.equal(contrastRatio("#ffffff", "#000000"), 21);
});
test("review content requires actual source identity and bounded ratings", () => {
  assert.equal(reviewSchema.safeParse({}).success, false);
  assert.equal(
    reviewSchema.safeParse({
      id: "fixture",
      applicationId: "test",
      username: "fixture",
      text: "Synthetic test only",
      source: "fixture",
      rating: 6,
    }).success,
    false,
  );
});
