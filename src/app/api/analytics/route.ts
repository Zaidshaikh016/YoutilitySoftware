import { NextResponse } from "next/server";
import { createHmac } from "node:crypto";
import { analyticsEventSchema } from "@/lib/analytics";
import {
  backendConfigured,
  getAdministrator,
  sameOrigin,
  serviceClient,
} from "@/lib/server/supabase";
import { getContent } from "@/lib/server/content-repository";
export async function POST(request: Request) {
  if (!sameOrigin(request)) return new NextResponse(null, { status: 403 });
  if (!backendConfigured()) return new NextResponse(null, { status: 204 });
  if (
    /bot|crawler|spider|headless|preview/i.test(
      request.headers.get("user-agent") || "",
    ) ||
    request.headers.get("dnt") === "1"
  )
    return new NextResponse(null, { status: 204 });
  try {
    const body = await request.text();
    if (body.length > 2048) return new NextResponse(null, { status: 413 });
    const parsed = analyticsEventSchema.safeParse(JSON.parse(body));
    if (!parsed.success) return new NextResponse(null, { status: 400 });
    const event = parsed.data;
    const { applications } = await getContent();
    const paths = [
      "/",
      "/about",
      "/products",
      "/upcoming",
      "/careers",
      "/careers/apply",
      "/contact",
      "/privacy",
      "/terms",
      "/legal",
      ...applications.map((a) => `/products/${a.slug}`),
    ];
    if (!paths.includes(event.path))
      return new NextResponse(null, { status: 400 });
    if (
      event.kind === "install_click" &&
      !applications.some(
        (a) =>
          a.id === event.appId &&
          a.status === "released" &&
          a.platforms[event.platform!],
      )
    )
      return new NextResponse(null, { status: 400 });
    if (await getAdministrator())
      return new NextResponse(null, { status: 204 });
    const db = serviceClient();
    // Short-lived, daily-rotating abuse key. Never store raw network addresses.
    const key = createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY!)
      .update(
        `${new Date().toISOString().slice(0, 10)}:${request.headers.get("x-forwarded-for") || "unknown"}`,
      )
      .digest("hex");
    const { data: allowed, error: limitError } = await db.rpc(
      "consume_rate_limit",
      { p_key: `analytics:${key}`, p_limit: 120, p_seconds: 60 },
    );
    if (limitError || !allowed) return new NextResponse(null, { status: 429 });
    await db
      .from("rate_limits")
      .delete()
      .like("key", "analytics:%")
      .lt("expires_at", new Date(Date.now() - 86400000).toISOString());
    const { error } = await db.from("website_analytics_events").upsert(
      {
        id: event.id,
        visitor_id: event.visitorId
          ? createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY!)
              .update(`visitor:${event.visitorId}`)
              .digest("hex")
          : null,
        kind: event.kind,
        source: event.source,
        path: event.path,
        new_visit: event.newVisit,
        application_id: event.appId,
        platform: event.platform,
      },
      { onConflict: "id", ignoreDuplicates: true },
    );
    return new NextResponse(null, { status: error ? 503 : 204 });
  } catch {
    return new NextResponse(null, { status: 400 });
  }
}
