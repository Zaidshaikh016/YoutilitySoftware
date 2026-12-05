import { NextResponse } from "next/server";
import { createHmac } from "node:crypto";
import { z } from "zod";
import {
  backendConfigured,
  getAdministrator,
  sameOrigin,
  serviceClient,
} from "@/lib/server/supabase";
import { visitorCountry } from "@/lib/server/country";
import { campaignSchema, matchesCampaign } from "@/lib/campaigns";
import { getContent } from "@/lib/server/content-repository";
const pathSchema = z
  .string()
  .max(160)
  .regex(/^\/(?:[a-z0-9-]+\/?)*$/);
export async function GET(request: Request) {
  if (!backendConfigured())
    return NextResponse.json({ messages: [], country: null });
  const path = pathSchema.safeParse(
    new URL(request.url).searchParams.get("path"),
  );
  if (!path.success || path.data.startsWith("/admin"))
    return NextResponse.json({ messages: [], country: null });
  const country = visitorCountry(request);
  const { data, error } = await serviceClient()
    .from("website_campaigns")
    .select("published")
    .not("published", "is", null)
    .order("updated_at", { ascending: false })
    .limit(100);
  if (error)
    return NextResponse.json({ messages: [], country }, { status: 503 });
  const messages = (data || [])
    .map((r) => campaignSchema.parse(r.published))
    .filter((c) => matchesCampaign(c, path.data, country));
  return NextResponse.json(
    { messages, country },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
const schema = z
  .object({
    id: z.string().uuid(),
    kind: z.enum(["page_view", "app_view", "message_view", "install_click"]),
    path: pathSchema,
    appId: z.string().max(100).nullable().default(null),
    messageId: z.string().uuid().nullable().default(null),
    visitorId: z.string().uuid().nullable().default(null),
  })
  .strict();
export async function POST(request: Request) {
  if (!sameOrigin(request)) return new NextResponse(null, { status: 403 });
  if (
    !backendConfigured() ||
    request.headers.get("dnt") === "1" ||
    /bot|crawler|spider|headless/i.test(request.headers.get("user-agent") || "")
  )
    return new NextResponse(null, { status: 204 });
  try {
    const text = await request.text();
    if (text.length > 2048) return new NextResponse(null, { status: 413 });
    const event = schema.parse(JSON.parse(text));
    if (event.path.startsWith("/admin") || (await getAdministrator()))
      return new NextResponse(null, { status: 204 });
    const { applications, settings } = await getContent();
    const publicPaths = [
      "/",
      "/products",
      "/upcoming",
      "/contact",
      "/privacy",
      "/terms",
      "/legal",
      "/email-preferences",
      ...applications.map((a) => `/products/${a.slug}`),
      ...(settings.visibility.about ? ["/about"] : []),
      ...(settings.visibility.careers ? ["/careers", "/careers/apply"] : []),
    ];
    if (
      !publicPaths.includes(event.path) ||
      (event.kind !== "message_view" && event.messageId) ||
      ((event.kind === "page_view" || event.kind === "message_view") &&
        event.appId)
    )
      return new NextResponse(null, { status: 400 });
    if (event.appId && !applications.some((a) => a.id === event.appId))
      return new NextResponse(null, { status: 400 });
    if (
      (event.kind === "app_view" || event.kind === "install_click") &&
      !event.appId
    )
      return new NextResponse(null, { status: 400 });
    const db = serviceClient(),
      country = visitorCountry(request);
    const hash = (s: string) =>
      createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY!)
        .update(s)
        .digest("hex");
    const limit = await db.rpc("consume_rate_limit", {
      p_key:
        "audience:" +
        hash(
          new Date().toISOString().slice(0, 10) +
            request.headers.get("x-forwarded-for"),
        ),
      p_limit: 120,
      p_seconds: 60,
    });
    if (limit.error || !limit.data)
      return new NextResponse(null, { status: 429 });
    if (event.kind === "message_view") {
      if (!event.messageId) return new NextResponse(null, { status: 400 });
      const row = await db
        .from("website_campaigns")
        .select("published")
        .eq("id", event.messageId)
        .single();
      if (
        !row.data?.published ||
        !matchesCampaign(
          campaignSchema.parse(row.data.published),
          event.path,
          country,
        )
      )
        return new NextResponse(null, { status: 400 });
    }
    const result = await db.from("website_audience_events").upsert(
      {
        id: event.id,
        kind: event.kind,
        path: event.path,
        application_id: event.appId,
        message_id: event.messageId,
        country,
        visitor_id: event.visitorId ? hash("visitor:" + event.visitorId) : null,
      },
      { onConflict: "id", ignoreDuplicates: true },
    );
    return new NextResponse(null, { status: result.error ? 503 : 204 });
  } catch {
    return new NextResponse(null, { status: 400 });
  }
}
