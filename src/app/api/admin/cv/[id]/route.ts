import { NextResponse } from "next/server";
import { getAdministrator, serviceClient } from "@/lib/server/supabase";
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await getAdministrator();
  if (!admin) return new NextResponse(null, { status: 403 });
  const { id } = await params;
  const row = await admin.client
    .from("submissions")
    .select("cv_path,cv_scan_status,retention_expires_at")
    .eq("id", id)
    .eq("kind", "careers")
    .maybeSingle();
  if (
    !row.data ||
    row.data.cv_scan_status !== "clean" ||
    new Date(row.data.retention_expires_at) < new Date()
  )
    return new NextResponse(null, { status: 403 });
  const url = await serviceClient()
    .storage.from("recruitment-quarantine")
    .createSignedUrl(row.data.cv_path, 60, { download: true });
  if (!url.data) return new NextResponse(null, { status: 503 });
  await admin.client
    .from("audit_events")
    .insert({ actor: admin.user.id, action: "cv_access", record_id: id });
  return NextResponse.redirect(url.data.signedUrl, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
