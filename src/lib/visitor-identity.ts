export const VISITOR_KEY = "ys-visitor-v1";
export const CHOICE_KEY = "ys-analytics-choice-v1";
type StorageAccess = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export function visitorIdentity(
  storage: StorageAccess,
  now = Date.now(),
): string | null {
  try {
    if (storage.getItem(CHOICE_KEY) !== "allow") return null;
    const stored = JSON.parse(storage.getItem(VISITOR_KEY) || "null");
    if (
      stored &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        stored.id,
      ) &&
      Number.isFinite(stored.expires) &&
      stored.expires > now
    )
      return stored.id;
    const id = crypto.randomUUID();
    storage.setItem(
      VISITOR_KEY,
      JSON.stringify({ id, expires: now + 365 * 86400000 }),
    );
    return id;
  } catch {
    return null;
  }
}
