import { NextResponse } from "next/server";
import { z } from "zod";
import {
  sameOrigin,
  serviceClient,
  backendConfigured,
} from "@/lib/server/supabase";
import { hash } from "@/lib/server/submissions";
export async function POST(request: Request) {
  if (!backendConfigured())
    return NextResponse.json(
      { error: "Email preferences are unavailable." },
      { status: 503 },
    );
  if (!sameOrigin(request))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const { action, token } = z
      .object({
        action: z.enum(["confirm", "unsubscribe"]),
        token: z.string().regex(/^[a-f0-9]{64}$/),
      })
      .parse(await request.json());
    const db = serviceClient();
    const tokenHash = hash(token);
    const result = await db
      .from("subscriptions")
      .select("id,status,token_expires_at")
      .eq(
        action === "confirm" ? "confirmation_hash" : "unsubscribe_hash",
        tokenHash,
      )
      .maybeSingle();
    if (!result.data)
      return NextResponse.json(
        { error: "This link is invalid or has already been used." },
        { status: 400 },
      );
    if (
      action === "confirm" &&
      new Date(result.data.token_expires_at) < new Date()
    )
      return NextResponse.json(
        { error: "This confirmation link has expired. Please register again." },
        { status: 400 },
      );
    const update = await db
      .from("subscriptions")
      .update(
        action === "confirm"
          ? { status: "confirmed", confirmed_at: new Date().toISOString() }
          : { status: "unsubscribed", confirmation_hash: null },
      )
      .eq("id", result.data.id);
    if (update.error) throw update.error;
    return NextResponse.json({
      message:
        action === "confirm"
          ? "Your subscription is confirmed."
          : "You have been unsubscribed.",
    });
  } catch {
    return NextResponse.json(
      { error: "The preference could not be updated." },
      { status: 400 },
    );
  }
}
