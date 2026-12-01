import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import {
  getAdministrator,
  sameOrigin,
  serviceClient,
} from "@/lib/server/supabase";
const input = z.object({
  appId: z.string().regex(/^[a-z0-9-]{1,100}$/),
  type: z.enum(["video/mp4", "video/webm"]),
  size: z
    .number()
    .int()
    .positive()
    .max(50 * 1024 * 1024),
});
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const admin = await getAdministrator();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const data = input.parse(await request.json());
    const { data: app, error } = await admin.client
      .from("applications")
      .select("id")
      .eq("id", data.appId)
      .maybeSingle();
    if (error || !app)
      return NextResponse.json(
        { error: "Save this application before uploading a video." },
        { status: 400 },
      );
    const bucket = serviceClient().storage.from("website-videos");
    const path = `${data.appId}/${randomUUID()}.${data.type === "video/mp4" ? "mp4" : "webm"}`;
    const signed = await bucket.createSignedUploadUrl(path, { upsert: false });
    if (signed.error) throw signed.error;
    return NextResponse.json(
      {
        uploadUrl: signed.data.signedUrl,
        videoUrl: bucket.getPublicUrl(path).data.publicUrl,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      {
        error:
          "Choose an MP4 or WebM video up to 50 MB. Upload could not be prepared.",
      },
      { status: 400 },
    );
  }
}
