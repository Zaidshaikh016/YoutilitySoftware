import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { Resend } from "resend";
import {
  backendConfigured,
  sessionClient,
  sameOrigin,
  serviceClient,
} from "@/lib/server/supabase";
import { createHash } from "node:crypto";
import {
  createOtpChallenge,
  validOtpChallenge,
  OTP_WINDOW_SECONDS,
} from "@/lib/server/otp-challenge";
const cookieName = "admin-otp-challenge";
const input = z.discriminatedUnion("action", [
  z.object({ action: z.literal("request") }).strict(),
  z
    .object({
      action: z.literal("verify"),
      token: z
        .string()
        .trim()
        .regex(/^\d{6,10}$/),
    })
    .strict(),
]);
const reply = (body: object, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
export async function POST(request: Request) {
  if (!backendConfigured())
    return reply({ error: "Sign-in is temporarily unavailable." }, 503);
  if (!sameOrigin(request)) return reply({ error: "Forbidden" }, 403);
  const email = process.env.ADMIN_OTP_EMAIL?.trim().toLowerCase();
  const userId = process.env.ADMIN_OTP_USER_ID;
  if (
    !email ||
    !userId ||
    !process.env.RESEND_API_KEY ||
    !process.env.EMAIL_FROM
  )
    return reply({ error: "Email sign-in is not configured yet." }, 503);
  try {
    const parsed = input.parse(await request.json());
    const db = serviceClient();
    const rate = async (kind: string, limit: number, seconds: number) => {
      const { data, error } = await db.rpc("consume_rate_limit", {
        p_key: createHash("sha256")
          .update(`admin-otp:${kind}:${userId}`)
          .digest("hex"),
        p_limit: limit,
        p_seconds: seconds,
      });
      return !error && data === true;
    };
    if (!(await rate(parsed.action, parsed.action === "request" ? 5 : 8, 900)))
      return reply(
        { error: "Too many attempts. Please try again in 15 minutes." },
        429,
      );
    const member = await db
      .from("website_admins")
      .select("user_id")
      .eq("user_id", userId)
      .maybeSingle();
    if (member.error || !member.data)
      return reply({ error: "Sign-in is temporarily unavailable." }, 503);
    const jar = await cookies();
    if (parsed.action === "request") {
      if (!(await rate("resend", 1, 60)))
        return reply(
          { error: "Please wait a minute before requesting another code." },
          429,
        );
      const account = await db.auth.admin.getUserById(userId);
      if (account.error || account.data.user.email?.toLowerCase() !== email)
        return reply({ error: "Sign-in is temporarily unavailable." }, 503);
      const generated = await db.auth.admin.generateLink({
        type: "magiclink",
        email,
      });
      if (
        generated.error ||
        generated.data.user.id !== userId ||
        !generated.data.properties.email_otp
      )
        return reply(
          { error: "Unable to send a code. Please try again later." },
          503,
        );
      const sent = await new Resend(process.env.RESEND_API_KEY).emails.send({
        from: process.env.EMAIL_FROM!,
        to: email,
        subject: "Youtilitysoftware.com",
        text: `Your Youtilitysoftware.com admin sign-in code is:\n\n${generated.data.properties.email_otp}\n\nEnter it in the admin sign-in page within 10 minutes. This code can only be used once. If you did not request it, you can ignore this email.`,
      });
      if (sent.error)
        return reply(
          { error: "Unable to deliver the code. Please try again later." },
          503,
        );
      jar.set(
        cookieName,
        createOtpChallenge(userId, process.env.SUPABASE_SERVICE_ROLE_KEY!),
        {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "strict",
          path: "/api/admin/auth",
          maxAge: OTP_WINDOW_SECONDS,
        },
      );
      return reply({ ok: true });
    }
    if (
      !validOtpChallenge(
        jar.get(cookieName)?.value,
        userId,
        process.env.SUPABASE_SERVICE_ROLE_KEY!,
      )
    )
      return reply(
        { error: "Your sign-in request expired. Please request a new code." },
        401,
      );
    const client = await sessionClient();
    const result = await client.auth.verifyOtp({
      email,
      token: parsed.token,
      type: "email",
    });
    if (result.error || !result.data.user)
      return reply(
        { error: "The code is invalid or expired. Please try again." },
        401,
      );
    const verifiedMember = await client
      .from("website_admins")
      .select("user_id")
      .eq("user_id", result.data.user.id)
      .maybeSingle();
    if (
      result.data.user.id !== userId ||
      result.data.user.email?.toLowerCase() !== email ||
      verifiedMember.error ||
      !verifiedMember.data
    ) {
      await client.auth.signOut();
      return reply({ error: "Sign-in failed." }, 403);
    }
    jar.set(cookieName, "", { path: "/api/admin/auth", maxAge: 0 });
    return reply({ ok: true });
  } catch {
    return reply(
      { error: "Unable to sign in. Please check your code and try again." },
      400,
    );
  }
}
export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return reply({ error: "Forbidden" }, 403);
  if (backendConfigured()) await (await sessionClient()).auth.signOut();
  (await cookies()).set(cookieName, "", { path: "/api/admin/auth", maxAge: 0 });
  return reply({ ok: true });
}
