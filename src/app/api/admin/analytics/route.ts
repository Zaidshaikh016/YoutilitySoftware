import { NextResponse } from "next/server";
import { getAdministrator } from "@/lib/server/supabase";
export async function GET() {
  const admin = await getAdministrator();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { data, error } = await admin.client.rpc("website_analytics_summary");
  if (error)
    return NextResponse.json(
      { error: "Analytics are temporarily unavailable. Please retry." },
      { status: 503 },
    );
  const extra = await admin.client.rpc("website_audience_summary");
  if (extra.error)
    return NextResponse.json(
      { error: "Audience statistics unavailable" },
      { status: 503 },
    );
  return NextResponse.json(
    { ...data, ...extra.data },
    {
      headers: { "Cache-Control": "private, no-store" },
    },
  );
}
