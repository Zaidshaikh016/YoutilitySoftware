import { test } from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { createRequire } from "node:module";

test("OTP route fails closed and verifies membership before establishing admin access", async () => {
  const state = {
    configured: true,
    origin: true,
    member: true,
    rate: true,
    delivery: true,
    valid: true,
    sent: 0,
    generated: 0,
    verified: 0,
    signedOut: 0,
    jar: new Map<string, string>(),
    cookieOptions: {} as Record<string, unknown>,
  };
  const db = {
    rpc: async () => ({ data: state.rate, error: null }),
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({
            data: state.member ? { user_id: "admin-id" } : null,
            error: null,
          }),
        }),
      }),
    }),
    auth: {
      admin: {
        getUserById: async () => ({
          data: { user: { id: "admin-id", email: "owner@example.com" } },
          error: null,
        }),
        generateLink: async () => {
          state.generated++;
          return {
            data: {
              user: { id: "admin-id" },
              properties: { email_otp: "123456" },
            },
            error: null,
          };
        },
      },
      verifyOtp: async () => {
        state.verified++;
        return state.valid
          ? {
              data: { user: { id: "admin-id", email: "owner@example.com" } },
              error: null,
            }
          : { data: { user: null }, error: { message: "invalid" } };
      },
      signOut: async () => {
        state.signedOut++;
      },
    },
  };
  const mocks = {
    "next/server": {
      NextResponse: {
        json: (data: unknown, options: ResponseInit) =>
          Response.json(data, options),
      },
    },
    "next/headers": {
      cookies: async () => ({
        get: (name: string) => ({ value: state.jar.get(name) }),
        set: (
          name: string,
          value: string,
          options: Record<string, unknown>,
        ) => {
          state.jar.set(name, value);
          state.cookieOptions = options;
        },
      }),
    },
    "@/lib/server/supabase": {
      backendConfigured: () => state.configured,
      sameOrigin: () => state.origin,
      serviceClient: () => db,
      sessionClient: async () => db,
    },
    resend: {
      Resend: class {
        emails = {
          send: async (message: {
            subject: string;
            to: string;
            text: string;
          }) => {
            state.sent++;
            assert.equal(message.subject, "Youtilitysoftware.com");
            assert.equal(message.to, "owner@example.com");
            return {
              error: state.delivery ? null : { message: "unavailable" },
            };
          },
        };
      },
    },
  };
  const output = await build({
    entryPoints: ["src/app/api/admin/auth/route.ts"],
    bundle: true,
    write: false,
    platform: "node",
    format: "cjs",
    plugins: [
      {
        name: "auth-test-adapters",
        setup(builder) {
          builder.onResolve(
            {
              filter:
                /^(next\/server|next\/headers|resend|@\/lib\/server\/supabase)$/,
            },
            (args) => ({ path: args.path, external: true }),
          );
        },
      },
    ],
  });
  const compiledModule = { exports: {} };
  const nativeRequire = createRequire(import.meta.url);
  new Function("require", "module", "exports", output.outputFiles[0].text)(
    (name: string) => mocks[name as keyof typeof mocks] ?? nativeRequire(name),
    compiledModule,
    compiledModule.exports,
  );
  const route = compiledModule.exports as {
    POST: (request: Request) => Promise<Response>;
  };
  const original = { ...process.env };
  Object.assign(process.env, {
    ADMIN_OTP_EMAIL: "owner@example.com",
    ADMIN_OTP_USER_ID: "admin-id",
    RESEND_API_KEY: "test",
    EMAIL_FROM: "test@example.com",
    SUPABASE_SERVICE_ROLE_KEY: "test-secret",
  });
  const call = (body: unknown) =>
    route.POST(
      new Request("https://example.com/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    );
  try {
    state.origin = false;
    assert.equal((await call({ action: "request" })).status, 403);
    state.origin = true;
    assert.equal(
      (await call({ email: "owner@example.com", password: "old" })).status,
      400,
    );
    state.member = false;
    assert.equal((await call({ action: "request" })).status, 503);
    assert.equal(state.generated, 0);
    state.member = true;
    state.rate = false;
    assert.equal((await call({ action: "request" })).status, 429);
    state.rate = true;
    state.delivery = false;
    assert.equal((await call({ action: "request" })).status, 503);
    assert.equal(state.jar.size, 0);
    state.delivery = true;
    assert.equal(
      (await call({ action: "verify", token: "123456" })).status,
      401,
    );
    assert.equal(state.verified, 0);
    const sent = await call({ action: "request" });
    assert.equal(sent.status, 200);
    assert.equal((await sent.text()).includes("123456"), false);
    assert.equal(state.cookieOptions.httpOnly, true);
    state.valid = false;
    assert.equal(
      (await call({ action: "verify", token: "000000" })).status,
      401,
    );
    state.valid = true;
    assert.equal(
      (await call({ action: "verify", token: "123456" })).status,
      200,
    );
    assert.equal(state.jar.get("admin-otp-challenge"), "");
    assert.equal(state.cookieOptions.path, "/api/admin/auth");
    assert.equal(
      (await call({ action: "verify", token: "123456" })).status,
      401,
    );
  } finally {
    for (const key of Object.keys(process.env))
      if (!(key in original)) delete process.env[key];
    Object.assign(process.env, original);
  }
});
