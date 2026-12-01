import { NextResponse } from "next/server";
import {
  getAdministrator,
  serviceClient,
  backendConfigured,
} from "@/lib/server/supabase";
import { z } from "zod";
export const dynamic = "force-dynamic";
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!backendConfigured() || !z.string().uuid().safeParse(id).success)
    return new NextResponse(null, { status: 404 });
  const db = serviceClient();
  const [apps, settings] = await Promise.all([
    db.from("published_applications").select("document"),
    db
      .from("website_settings")
      .select("published")
      .eq("id", "global")
      .maybeSingle(),
  ]);
  const reference = `/media/${id}`;
  const published = JSON.stringify([
    apps.data,
    settings.data?.published,
  ]).includes(reference);
  if (!published && !(await getAdministrator()))
    return new NextResponse(null, { status: 404 });
  const asset = await db
    .from("media_assets")
    .select("path")
    .eq("id", id)
    .maybeSingle();
  if (!asset.data) return new NextResponse(null, { status: 404 });
  const object = await db.storage
    .from("website-media")
    .createSignedUrl(asset.data.path, 60);
  if (!object.data) return new NextResponse(null, { status: 404 });
  return NextResponse.redirect(object.data.signedUrl, {
    headers: {
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
