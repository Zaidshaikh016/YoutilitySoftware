import test from "node:test";
import assert from "node:assert/strict";
import {
  parseProducts,
  publicProducts,
  products,
  getProduct,
} from "../../src/lib/products";
import { filterProducts } from "../../src/lib/product-display";
import {
  appSchema,
  contactSchema,
  subscribeSchema,
  interestSchema,
  careerSchema,
  validateCvMetadata,
} from "../../src/lib/schemas";
test("portfolio validates and sorts six supplied products", () => {
  assert.equal(products.length, 6);
  assert.equal(products[0].name, "Checkmate");
  assert.equal(products[1].name, "HistorAI");
  assert.ok(
    products.every((p) =>
      p.features.every((f) => f.availability === "planned"),
    ),
  );
});
test("hidden entries cannot enter public listings or filters", () => {
  const hidden = {
    ...products[0],
    id: "private",
    slug: "private",
    status: "hidden" as const,
  };
  assert.equal(publicProducts([hidden]).length, 0);
  assert.equal(filterProducts([hidden], "", "", "", "").length, 0);
  assert.equal(getProduct("unlisted"), undefined);
});
test("schema rejects malformed URLs, duplicate slugs and invalid status", () => {
  assert.throws(
    () => parseProducts([products[0], products[0]]),
    /Duplicate product/,
  );
  assert.equal(
    appSchema.safeParse({
      ...products[0],
      platforms: { android: "javascript:alert(1)", ios: null, web: null },
    }).success,
    false,
  );
  assert.equal(
    appSchema.safeParse({ ...products[0], status: "live" }).success,
    false,
  );
});
test("optional assets and availability remain null-safe", () => {
  assert.ok(
    products.every(
      (p) =>
        appSchema.safeParse({
          ...p,
          logo: null,
          heroImage: null,
          screenshots: [],
        }).success,
    ),
  );
  assert.ok(
    products.every((p) =>
      Object.values(p.platforms).every((url) => url === null),
    ),
  );
});
test("new product enters sort and filters without page changes", () => {
  const app = {
    ...products[0],
    id: "new-app",
    slug: "new-app",
    displayOrder: 0,
  };
  assert.equal(publicProducts([...products, app])[0].slug, "new-app");
  assert.equal(
    filterProducts(products, "MEMORY", "", "", "")[0].name,
    "HistorAI",
  );
  assert.equal(filterProducts(products, "", "", "coming-soon", "").length, 2);
  assert.equal(filterProducts(products, "", "", "", "ios").length, 0);
});
test("subscriptions and interest require valid email and explicit consent", () => {
  assert.equal(
    subscribeSchema.safeParse({ email: "bad", consent: true }).success,
    false,
  );
  assert.equal(
    subscribeSchema.safeParse({ email: "test@example.com", consent: false })
      .success,
    false,
  );
  assert.equal(
    interestSchema.safeParse({
      email: "test@example.com",
      name: "",
      productId: "vitai",
      consent: true,
    }).success,
    true,
  );
});
test("contact and career schemas reject incomplete requests and unsafe URLs", () => {
  assert.equal(contactSchema.safeParse({}).success, false);
  assert.equal(
    careerSchema.safeParse({
      name: "Test Person",
      email: "test@example.com",
      phone: "",
      department: "Software Engineering",
      employmentType: "Permanent",
      linkedin: "javascript:alert(1)",
      portfolio: "",
      message: "",
      consent: true,
    }).success,
    false,
  );
});
test("CV validation rejects empty, oversized and mismatched uploads", () => {
  assert.ok(
    validateCvMetadata({ name: "cv.pdf", size: 0, type: "application/pdf" }),
  );
  assert.ok(
    validateCvMetadata({
      name: "cv.pdf",
      size: 5242881,
      type: "application/pdf",
    }),
  );
  assert.ok(
    validateCvMetadata({ name: "cv.exe", size: 100, type: "application/pdf" }),
  );
  assert.ok(
    validateCvMetadata({ name: "cv.docx", size: 100, type: "application/pdf" }),
  );
  assert.equal(
    validateCvMetadata({ name: "cv.pdf", size: 100, type: "application/pdf" }),
    null,
  );
});
