import { NextResponse } from "next/server";
import { z } from "zod";
import {
  backendConfigured,
  sessionClient,
  sameOrigin,
  serviceClient,
} from "@/lib/server/supabase";
import { createHash } from "node:crypto";
export async function POST(request: Request) {
  if (!backendConfigured())
    return NextResponse.json({ error: "Unavailable" }, { status: 503 });
  if (!sameOrigin(request))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const parsed = z
      .object({
        email: z.string().email().max(254),
        password: z.string().min(1).max(200),
      })
      .parse(await request.json());
    const key = createHash("sha256")
      .update(`login:${parsed.email.toLowerCase()}`)
      .digest("hex");
    const { data: allowed, error } = await serviceClient().rpc(
      "consume_rate_limit",
      { p_key: key, p_limit: 8, p_seconds: 900 },
    );
    if (error || !allowed)
      return NextResponse.json({ error: "Try again later" }, { status: 429 });
    const client = await sessionClient();
    const result = await client.auth.signInWithPassword(parsed);
    if (result.error)
      return NextResponse.json({ error: "Sign-in failed" }, { status: 401 });
    const member = await client
      .from("website_admins")
      .select("user_id")
      .eq("user_id", result.data.user.id)
      .maybeSingle();
    if (!member.data) {
      await client.auth.signOut();
      return NextResponse.json({ error: "Sign-in failed" }, { status: 403 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Sign-in failed" }, { status: 400 });
  }
}
export async function DELETE(request: Request) {
  if (!sameOrigin(request))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (backendConfigured()) await (await sessionClient()).auth.signOut();
  return NextResponse.json({ ok: true });
}
