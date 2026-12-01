/** Explicit deployment origins avoid trusting spoofable forwarded headers. */
export function trustedRequestOrigin(
  request: Request,
  configuredOrigins: (string | undefined)[],
) {
  const origin = request.headers.get("origin");
  if (!origin || origin === "null") return false;
  const allowed = configuredOrigins.filter(Boolean);
  // Direct-origin fallback supports local development and unconfigured builds.
  if (!allowed.length) return origin === new URL(request.url).origin;
  return allowed.some((value) => {
    try {
      return origin === new URL(value!).origin;
    } catch {
      return false;
    }
  });
}
