import { test } from "node:test";
import assert from "node:assert/strict";
import { appSchema } from "../../src/lib/schemas";
import apps from "../../src/content/apps.json";
test("legacy screenshot documents retain captions and default layout", () => {
  assert.deepEqual(appSchema.parse(apps[0]).screenshotGallery, {
    style: "cards",
    aspectRatio: "original",
    showCaptions: true,
  });
});
test("store artwork supports both orientations and rejects unsafe settings", () => {
  for (const aspectRatio of ["original", "9:16", "16:9"]) {
    const a = appSchema.parse({
      ...apps[0],
      screenshotGallery: { style: "store", aspectRatio, showCaptions: false },
    });
    assert.equal(a.screenshotGallery.aspectRatio, aspectRatio);
  }
  assert.equal(
    appSchema.safeParse({ ...apps[0], screenshotGallery: { style: "unsafe" } })
      .success,
    false,
  );
});
