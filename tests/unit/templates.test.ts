import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createFromTemplate,
  pageTemplates,
} from "../../src/lib/page-templates";
import { appSchema } from "../../src/lib/schemas";
for (const t of pageTemplates)
  test(`${t.id}: valid isolated safe draft`, () => {
    const a = createFromTemplate(t.id, "Example", "test-one", 1),
      b = createFromTemplate(t.id, "Example", "test-two", 2);
    assert.ok(appSchema.safeParse(a).success);
    assert.notEqual(a.slug, b.slug);
    assert.equal(a.publicationStatus, "draft");
    assert.equal(a.seo.index, false);
    assert.equal(a.reviews.length, 0);
    assert.ok(a.features.every((f) => f.availability === "planned"));
    assert.ok(Object.values(a.platforms).every((v) => v === null));
    a.features[0].title = "Changed";
    assert.notEqual(a.features[0].title, b.features[0].title);
    assert.deepEqual(
      a.sections.filter((s) => s.enabled).map((s) => s.type),
      [...t.sections],
    );
  });
test("rejects unknown templates and blank names", () => {
  assert.throws(() => createFromTemplate("bad", "Example", "x", 1));
  assert.throws(() => createFromTemplate("launch", " ", "x", 1));
});
