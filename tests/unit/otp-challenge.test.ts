import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createOtpChallenge,
  validOtpChallenge,
  OTP_WINDOW_SECONDS,
} from "../../src/lib/server/otp-challenge";
test("OTP challenge binds the account, expires, and rejects tampering", () => {
  const now = 1000000,
    secret = "test-only-secret",
    user = "test-admin";
  const challenge = createOtpChallenge(user, secret, now);
  assert.equal(validOtpChallenge(challenge, user, secret, now), true);
  assert.equal(validOtpChallenge(challenge, "other-admin", secret, now), false);
  assert.equal(validOtpChallenge(challenge, user, "wrong-secret", now), false);
  assert.equal(
    validOtpChallenge(challenge, user, secret, now + OTP_WINDOW_SECONDS * 1000),
    false,
  );
  assert.equal(
    validOtpChallenge(challenge + ".extra", user, secret, now),
    false,
  );
  assert.equal(
    validOtpChallenge("tampered." + challenge.split(".")[1], user, secret, now),
    false,
  );
  assert.equal(validOtpChallenge(undefined, user, secret, now), false);
});
