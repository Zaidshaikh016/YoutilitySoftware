import test from "node:test";
import assert from "node:assert/strict";
import {
  CHOICE_KEY,
  VISITOR_KEY,
  visitorIdentity,
} from "../../src/lib/visitor-identity";
test("visitor identity survives reloads, expires, and respects choice and disabled storage", () => {
  const data = new Map<string, string>();
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
  };
  assert.equal(visitorIdentity(storage), null);
  storage.setItem(CHOICE_KEY, "allow");
  const first = visitorIdentity(storage, 1000);
  assert.ok(first);
  assert.equal(visitorIdentity(storage, 2000), first);
  assert.notEqual(visitorIdentity(storage, 366 * 86400000), first);
  storage.setItem(CHOICE_KEY, "decline");
  storage.removeItem(VISITOR_KEY);
  assert.equal(visitorIdentity(storage), null);
  assert.equal(
    visitorIdentity({
      ...storage,
      getItem: () => {
        throw Error("Blocked");
      },
    }),
    null,
  );
});
