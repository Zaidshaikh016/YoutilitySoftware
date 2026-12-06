import test from "node:test";
import assert from "node:assert/strict";
import { appSchema } from "../../src/lib/schemas";
import apps from "../../src/content/apps.json";

test("secondary walkthroughs preserve legacy defaults and validate independent video links", () => {
  const legacy = appSchema.parse(apps[0]);
  assert.equal(legacy.secondaryVideoUrl, null);
  assert.equal(legacy.secondaryVideoTitle, "Additional walkthrough");
  const updated = appSchema.parse({
    ...legacy,
    videoUrl: "https://example.com/trailer.mp4",
    secondaryVideoUrl: "https://example.com/offline.mp4",
    secondaryVideoTitle: "Offline AI walkthrough",
  });
  assert.notEqual(updated.videoUrl, updated.secondaryVideoUrl);
  assert.equal(updated.secondaryVideoTitle, "Offline AI walkthrough");
  for (const secondaryVideoUrl of [
    "javascript:alert(1)",
    "http://example.com/video.mp4",
    "/local.mp4",
  ])
    assert.equal(
      appSchema.safeParse({ ...updated, secondaryVideoUrl }).success,
      false,
    );
});
