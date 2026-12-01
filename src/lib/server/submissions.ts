import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { Resend } from "resend";
import { backendConfigured, serviceClient } from "./supabase";
export function formsEnabled(kind: string) {
  return (
    process.env.WEBSITE_FORMS_ENABLED === "true" &&
    backendConfigured() &&
    !!(
      process.env.TURNSTILE_SECRET_KEY &&
      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY &&
      process.env.NEXT_PUBLIC_SITE_URL &&
      process.env.RESEND_API_KEY &&
      process.env.EMAIL_FROM
    ) &&
    (!["contact", "feedback"].includes(kind) ||
      !!process.env.BUSINESS_ENQUIRY_EMAIL) &&
    (kind !== "careers" ||
      !!(
        process.env.RECRUITMENT_EMAIL &&
        process.env.RECRUITMENT_RECIPIENT_CONFIRMED === "true" &&
        process.env.CV_SCANNER_URL &&
        process.env.CV_SCANNER_SECRET &&
        process.env.RECRUITMENT_RETENTION_DAYS
      ))
  );
}
export const hash = (value: string) =>
  createHash("sha256").update(value).digest("hex");
export async function checkAbuse(token: string, email: string) {
  if (!token) throw new Error("Please complete the security check.");
  const db = serviceClient();
  const rate = await db.rpc("consume_rate_limit", {
    p_key: hash(`form:${email.toLowerCase()}`),
    p_limit: 5,
    p_seconds: 900,
  });
  if (rate.error || !rate.data) throw new Error("Please try again later.");
  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      body: new URLSearchParams({
        secret: process.env.TURNSTILE_SECRET_KEY!,
        response: token,
      }),
    },
  );
  const result = await response.json();
  const hostname = new URL(process.env.NEXT_PUBLIC_SITE_URL!).hostname;
  if (!result.success || result.hostname !== hostname)
    throw new Error("Security check failed. Please try again.");
}
export async function sendNotification(
  id: string,
  kind: string,
  email: string,
  retry?: { id: string; attempts: number },
) {
  const db = serviceClient();
  const queued = retry
    ? { data: { id: retry.id }, error: null }
    : await db
        .from("email_outbox")
        .insert({ submission_id: id, kind })
        .select("id")
        .single();
  if (queued.error) return;
  try {
    const recipient =
      kind === "careers"
        ? process.env.RECRUITMENT_EMAIL
        : process.env.BUSINESS_ENQUIRY_EMAIL;
    const result = await new Resend(process.env.RESEND_API_KEY).emails.send(
      {
        from: process.env.EMAIL_FROM!,
        to: recipient!,
        replyTo: email,
        subject: `Youtility: new ${kind} submission`,
        text: `A new ${kind} submission is available in the protected Content Manager.\n${process.env.NEXT_PUBLIC_SITE_URL}/admin\nRecord: ${id}\nNo private attachments are included.`,
      },
      { idempotencyKey: `submission-${id}` },
    );
    if (result.error) throw result.error;
    await db
      .from("email_outbox")
      .update({ status: "sent", attempts: (retry?.attempts ?? 0) + 1 })
      .eq("id", queued.data.id);
  } catch {
    await db
      .from("email_outbox")
      .update({
        status: (retry?.attempts ?? 0) >= 4 ? "failed" : "pending",
        attempts: (retry?.attempts ?? 0) + 1,
      })
      .eq("id", queued.data.id);
  }
}
export async function subscribe(email: string, scope: string) {
  const db = serviceClient();
  const normalized = email.trim().toLowerCase();
  const existing = await db
    .from("subscriptions")
    .select("id,status")
    .eq("email", normalized)
    .eq("scope", scope)
    .maybeSingle();
  if (existing.error) throw existing.error;
  if (existing.data?.status === "confirmed") return;
  const confirmation = randomBytes(32).toString("hex");
  const unsubscribe = randomBytes(32).toString("hex");
  const data = {
    email: normalized,
    scope,
    status: "pending",
    confirmation_hash: hash(confirmation),
    unsubscribe_hash: hash(unsubscribe),
    token_expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    consent_at: new Date().toISOString(),
  };
  const saved = await db
    .from("subscriptions")
    .upsert(data, { onConflict: "email,scope" })
    .select("id")
    .single();
  if (saved.error) throw saved.error;
  const origin = process.env.NEXT_PUBLIC_SITE_URL!;
  const queue = await db
    .from("email_outbox")
    .insert({ subscription_id: saved.data.id, kind: "confirmation" })
    .select("id")
    .single();
  try {
    const result = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: process.env.EMAIL_FROM!,
      to: normalized,
      subject: "Confirm your Youtility email preference",
      text: `Confirm ${scope === "company" ? "company news and product announcements" : `launch notifications for ${scope}`} by opening this link and pressing Confirm:\n${origin}/email-preferences?action=confirm&token=${confirmation}\n\nTo unsubscribe:\n${origin}/email-preferences?action=unsubscribe&token=${unsubscribe}\n\nIf you did not request this, ignore this email.`,
    });
    if (result.error) throw result.error;
    if (queue.data)
      await db
        .from("email_outbox")
        .update({ status: "sent", attempts: 1 })
        .eq("id", queue.data.id);
  } catch {
    if (queue.data)
      await db
        .from("email_outbox")
        .update({ status: "failed", attempts: 1 })
        .eq("id", queue.data.id);
    throw new Error("Confirmation could not be sent. Please try again later.");
  }
}
