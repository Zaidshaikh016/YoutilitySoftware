import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
export const OTP_WINDOW_SECONDS = 600;
export function createOtpChallenge(
  userId: string,
  secret: string,
  now = Date.now(),
) {
  const payload = Buffer.from(
    JSON.stringify({
      userId,
      expires: now + OTP_WINDOW_SECONDS * 1000,
      nonce: randomBytes(16).toString("hex"),
    }),
  ).toString("base64url");
  return `${payload}.${createHmac("sha256", secret).update(payload).digest("base64url")}`;
}
export function validOtpChallenge(
  value: string | undefined,
  userId: string,
  secret: string,
  now = Date.now(),
) {
  if (!value || value.length > 1000) return false;
  try {
    const [payload, signature, extra] = value.split(".");
    if (extra || !payload || !signature) return false;
    const actual = Buffer.from(signature, "base64url");
    const expected = createHmac("sha256", secret).update(payload).digest();
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected))
      return false;
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    return (
      data.userId === userId &&
      Number.isFinite(data.expires) &&
      data.expires > now &&
      data.expires <= now + OTP_WINDOW_SECONDS * 1000
    );
  } catch {
    return false;
  }
}
