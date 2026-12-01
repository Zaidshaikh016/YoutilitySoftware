import { NextResponse } from "next/server";
import { serviceClient, backendConfigured } from "@/lib/server/supabase";
import { sendNotification } from "@/lib/server/submissions";
export async function POST(request: Request) {
  if (
    !process.env.MAINTENANCE_SECRET ||
    request.headers.get("authorization") !==
      `Bearer ${process.env.MAINTENANCE_SECRET}` ||
    !backendConfigured()
  )
    return new NextResponse(null, { status: 403 });
  const db = serviceClient();
  const expired = await db
    .from("submissions")
    .select("id,cv_path")
    .lt("retention_expires_at", new Date().toISOString())
    .limit(100);
  let deleted = 0;
  for (const row of expired.data ?? []) {
    if (row.cv_path) {
      const result = await db.storage
        .from("recruitment-quarantine")
        .remove([row.cv_path]);
      if (result.error) continue;
    }
    const result = await db.from("submissions").delete().eq("id", row.id);
    if (!result.error) deleted++;
  }
  await db
    .from("rate_limits")
    .delete()
    .lt("expires_at", new Date().toISOString());
  const pending = await db
    .from("email_outbox")
    .select("id,submission_id,kind,attempts")
    .eq("status", "pending")
    .lt("attempts", 5)
    .limit(25);
  for (const item of pending.data ?? []) {
    if (!item.submission_id) continue;
    const submission = await db
      .from("submissions")
      .select("data,cv_scan_status")
      .eq("id", item.submission_id)
      .maybeSingle();
    if (
      !submission.data ||
      (item.kind === "careers" && submission.data.cv_scan_status !== "clean")
    )
      continue;
    await sendNotification(
      item.submission_id,
      item.kind,
      submission.data.data.email,
      { id: item.id, attempts: item.attempts },
    );
  }
  return NextResponse.json({ deleted });
}
