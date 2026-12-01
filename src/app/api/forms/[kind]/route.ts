import { NextResponse } from "next/server";
import { contactSchema, interestSchema, subscribeSchema } from "@/lib/schemas";
import { feedbackSchema } from "@/lib/content-model";
import { sameOrigin, serviceClient } from "@/lib/server/supabase";
import {
  formsEnabled,
  checkAbuse,
  subscribe,
  sendNotification,
} from "@/lib/server/submissions";
export async function POST(
  request: Request,
  { params }: { params: Promise<{ kind: string }> },
) {
  const { kind } = await params;
  if (!["contact", "feedback", "interest", "subscribe"].includes(kind))
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!formsEnabled(kind))
    return NextResponse.json(
      { error: "Submissions are not available yet." },
      { status: 503 },
    );
  if (!sameOrigin(request))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const text = await request.text();
    if (text.length > 20000)
      return NextResponse.json({ error: "Request too large" }, { status: 413 });
    const input = JSON.parse(text);
    const schema =
      kind === "contact"
        ? contactSchema
        : kind === "feedback"
          ? feedbackSchema
          : kind === "interest"
            ? interestSchema
            : subscribeSchema;
    const result = schema.safeParse(input);
    if (!result.success)
      return NextResponse.json(
        { error: "Please check the form fields." },
        { status: 400 },
      );
    const value = result.data;
    await checkAbuse(String(input.turnstileToken ?? ""), value.email);
    const db = serviceClient();
    let productId: null | string = null;
    if ("productId" in value) {
      const product = await db
        .from("published_applications")
        .select("id,document")
        .eq("id", value.productId)
        .maybeSingle();
      if (!product.data || product.data.document.status === "hidden")
        return NextResponse.json(
          { error: "Application is not available." },
          { status: 400 },
        );
      productId = product.data.id;
    }
    if (kind === "subscribe" || kind === "interest") {
      await subscribe(
        value.email,
        kind === "subscribe" ? "company" : productId!,
      );
      return NextResponse.json({
        message:
          "If confirmation is needed, an email has been sent. Please check your inbox.",
      });
    }
    const saved = await db
      .from("submissions")
      .insert({ kind, application_id: productId, data: value })
      .select("id")
      .single();
    if (saved.error) throw saved.error;
    await sendNotification(saved.data.id, kind, value.email);
    return NextResponse.json({
      message: "Your message has been received. Thank you.",
    });
  } catch {
    return NextResponse.json(
      { error: "Your request could not be completed. Please try again later." },
      { status: 503 },
    );
  }
}
