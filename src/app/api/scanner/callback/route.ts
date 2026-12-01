import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { serviceClient } from "@/lib/server/supabase";
import { sendNotification } from "@/lib/server/submissions";
export async function POST(request: Request) {
  const expected = process.env.CV_SCANNER_SECRET;
  const supplied =
    request.headers.get("authorization")?.replace(/^Bearer /, "") ?? "";
  if (
    !expected ||
    Buffer.byteLength(expected) !== Buffer.byteLength(supplied) ||
    !timingSafeEqual(Buffer.from(expected), Buffer.from(supplied))
  )
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const input = z
      .object({
        applicationId: z.string().uuid(),
        status: z.enum(["clean", "infected", "error"]),
      })
      .parse(await request.json());
    const db = serviceClient();
    const row = await db
      .from("submissions")
      .select("data,cv_scan_status")
      .eq("id", input.applicationId)
      .eq("kind", "careers")
      .maybeSingle();
    if (!row.data)
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (
      row.data.cv_scan_status === "infected" ||
      row.data.cv_scan_status === "clean"
    )
      return NextResponse.json({ ok: true });
    const updated = await db
      .from("submissions")
      .update({ cv_scan_status: input.status })
      .eq("id", input.applicationId)
      .eq("cv_scan_status", row.data.cv_scan_status)
      .select("id")
      .maybeSingle();
    if (updated.error) throw updated.error;
    if (!updated.data) return NextResponse.json({ ok: true });
    if (
      input.status === "clean" &&
      process.env.RECRUITMENT_RECIPIENT_CONFIRMED === "true"
    )
      await sendNotification(
        input.applicationId,
        "careers",
        row.data.data.email,
      );
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Callback rejected" }, { status: 400 });
  }
}
