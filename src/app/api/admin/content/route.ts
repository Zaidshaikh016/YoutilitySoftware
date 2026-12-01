import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  getAdministrator,
  sameOrigin,
  serviceClient,
} from "@/lib/server/supabase";
import { appSchema } from "@/lib/schemas";
import { settingsSchema, jobSchema } from "@/lib/content-model";
const command = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("delete-application"),
    id: z.string(),
    revision: z.number().int().positive(),
  }),
  z.object({
    action: z.literal("save"),
    document: appSchema,
    revision: z.number().int().nonnegative(),
  }),
  z.object({
    action: z.literal("publish"),
    id: z.string(),
    revision: z.number().int(),
  }),
  z.object({
    action: z.literal("withdraw"),
    id: z.string(),
    state: z.enum(["draft", "archived"]),
  }),
  z.object({
    action: z.literal("settings"),
    document: settingsSchema,
    publish: z.boolean(),
  }),
  z.object({
    action: z.literal("jobs"),
    documents: z.array(jobSchema).max(200),
  }),
  z.object({ action: z.literal("delete-media"), id: z.string().uuid() }),
  z.object({
    action: z.literal("submission-status"),
    id: z.string().uuid(),
    status: z.enum(["new", "under-review", "planned", "resolved", "archived"]),
  }),
  z.object({
    action: z.literal("subscription-status"),
    id: z.string().uuid(),
    status: z.literal("unsubscribed"),
  }),
]);
export async function GET(request: Request) {
  const admin = await getAdministrator();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const collection = new URL(request.url).searchParams.get("collection");
  const db = admin.client;
  let result;
  if (collection === "Media") {
    result = await db
      .from("media_assets")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);
    return NextResponse.json({
      items: result.data?.map((a) => ({ ...a, url: `/media/${a.id}` })) ?? [],
    });
  }
  if (
    collection === "Mailing list" ||
    collection === "Registrations of interest"
  ) {
    let query = db
      .from("subscriptions")
      .select("id,email,scope,status,created_at")
      .order("created_at", { ascending: false })
      .limit(100);
    query =
      collection === "Mailing list"
        ? query.eq("scope", "company")
        : query.neq("scope", "company");
    result = await query;
  } else {
    const kind =
      collection === "Feedback"
        ? "feedback"
        : collection === "Career applications"
          ? "careers"
          : collection === "Business enquiries"
            ? "contact"
            : null;
    if (!kind)
      return NextResponse.json(
        { error: "Invalid collection" },
        { status: 400 },
      );
    result = await db
      .from("submissions")
      .select("id,application_id,data,status,cv_scan_status,created_at")
      .eq("kind", kind)
      .order("created_at", { ascending: false })
      .limit(100);
  }
  if (result.error)
    return NextResponse.json({ error: "Records unavailable" }, { status: 503 });
  return NextResponse.json(
    { items: result.data },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const admin = await getAdministrator();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const text = await request.text();
    if (text.length > 2_000_000)
      return NextResponse.json({ error: "Content too large" }, { status: 413 });
    const parsed = command.safeParse(JSON.parse(text));
    if (!parsed.success)
      return NextResponse.json(
        {
          error: parsed.error.issues
            .map((i) => `${i.path.join(".")}: ${i.message}`)
            .join("; "),
        },
        { status: 400 },
      );
    const input = parsed.data;
    const { data: allowed, error: rateError } = await serviceClient().rpc(
      "consume_rate_limit",
      { p_key: `admin:${admin.user.id}`, p_limit: 120, p_seconds: 60 },
    );
    if (rateError || !allowed)
      return NextResponse.json(
        { error: "Please try again shortly" },
        { status: 429 },
      );
    const db = admin.client;
    let revision;
    if (input.action === "save") {
      if (
        input.document.reviews.some(
          (r) => r.applicationId !== input.document.id,
        )
      )
        return NextResponse.json(
          { error: "Review belongs to another application" },
          { status: 400 },
        );
      const now = new Date().toISOString();
      const result = await db.rpc("save_application", {
        p_document: {
          ...input.document,
          updatedAt: now,
          createdAt: input.document.createdAt || now,
        },
        p_revision: input.revision,
      });
      if (result.error)
        return NextResponse.json(
          {
            error:
              "Save conflict or invalid record. Reload the latest draft before retrying.",
          },
          { status: 409 },
        );
      revision = result.data;
    }
    if (input.action === "publish") {
      const row = await db
        .from("applications")
        .select("draft,revision")
        .eq("id", input.id)
        .single();
      if (row.error || row.data.revision !== input.revision)
        return NextResponse.json(
          { error: "Draft changed; reload before publishing." },
          { status: 409 },
        );
      const app = appSchema.parse(row.data.draft);
      if (app.status === "hidden")
        return NextResponse.json(
          { error: "Hidden applications cannot be published." },
          { status: 400 },
        );
      const result = await db.rpc("publish_application", {
        p_id: input.id,
        p_revision: input.revision,
      });
      if (result.error)
        return NextResponse.json(
          {
            error:
              "Publication failed. Check slug uniqueness and current draft revision.",
          },
          { status: 409 },
        );
    }
    if (input.action === "withdraw") {
      const result = await db.rpc("withdraw_application", {
        p_id: input.id,
        p_state: input.state,
      });
      if (result.error) throw result.error;
    }
    if (input.action === "delete-application") {
      const result = await db.rpc("delete_archived_application", {
        p_id: input.id,
        p_revision: input.revision,
      });
      if (result.error)
        return NextResponse.json(
          {
            error:
              "Deletion refused. Reload the current archived version. Applications with private records must remain archived.",
          },
          { status: 409 },
        );
    }
    if (input.action === "settings") {
      const result = await db.from("website_settings").upsert({
        id: "global",
        draft: input.document,
        ...(input.publish ? { published: input.document } : {}),
        updated_at: new Date().toISOString(),
      });
      if (result.error) throw result.error;
    }
    if (input.action === "jobs") {
      const result = await db.rpc("replace_jobs", { p_jobs: input.documents });
      if (result.error) throw result.error;
    }
    if (input.action === "submission-status") {
      const result = await db
        .from("submissions")
        .update({ status: input.status })
        .eq("id", input.id);
      if (result.error) throw result.error;
    }
    if (input.action === "subscription-status") {
      const result = await db
        .from("subscriptions")
        .update({ status: "unsubscribed", confirmation_hash: null })
        .eq("id", input.id);
      if (result.error) throw result.error;
    }
    if (input.action === "delete-media") {
      const result = await db.rpc("delete_unused_media", { p_id: input.id });
      if (result.error)
        return NextResponse.json(
          {
            error:
              "This asset is referenced by content or could not be deleted.",
          },
          { status: 409 },
        );
      if (result.data) {
        const deletion = await serviceClient()
          .storage.from("website-media")
          .remove([result.data]);
        if (deletion.error) throw deletion.error;
      }
    }
    await db.from("audit_events").insert({
      actor: admin.user.id,
      action: input.action,
      record_id: "id" in input ? input.id : undefined,
    });
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, revision });
  } catch {
    return NextResponse.json(
      { error: "Changes could not be saved. No internal details are exposed." },
      { status: 503 },
    );
  }
}
