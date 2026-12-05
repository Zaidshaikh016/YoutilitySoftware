import { NextResponse } from "next/server";
import { getAdministrator, sameOrigin } from "@/lib/server/supabase";
import { campaignSchema } from "@/lib/campaigns";
export async function GET() {
  const admin = await getAdministrator();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { data, error } = await admin.client
    .from("website_campaigns")
    .select("*")
    .order("updated_at", { ascending: false })
    .limit(100);
  return NextResponse.json(
    error ? { error: "Messages unavailable" } : { items: data },
    { status: error ? 503 : 200, headers: { "Cache-Control": "no-store" } },
  );
}
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const admin = await getAdministrator();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const doc = campaignSchema.parse(await request.json());
    const { revision, ...fields } = doc;
    const update = {
      draft: { ...doc, revision: revision + 1 },
      revision: revision + 1,
      updated_at: new Date().toISOString(),
      ...(doc.status === "active"
        ? { published: { ...fields, revision: revision + 1 } }
        : doc.status === "recalled"
          ? { published: null }
          : {}),
    };
    const result =
      revision === 0
        ? await admin.client
            .from("website_campaigns")
            .insert({ id: doc.id, ...update })
            .select()
            .single()
        : await admin.client
            .from("website_campaigns")
            .update(update)
            .eq("id", doc.id)
            .eq("revision", revision)
            .select()
            .single();
    return NextResponse.json(
      result.error
        ? {
            error:
              "Save conflict or failure. Reload messages before editing again.",
          }
        : { item: result.data },
      { status: result.error ? 409 : 200 },
    );
  } catch {
    return NextResponse.json(
      { error: "Check message fields." },
      { status: 400 },
    );
  }
}
