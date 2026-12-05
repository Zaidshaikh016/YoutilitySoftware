import { getContent } from "@/lib/server/content-repository";
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { careerSchema } from "@/lib/schemas";
import { formsEnabled, checkAbuse } from "@/lib/server/submissions";
import { sameOrigin, serviceClient } from "@/lib/server/supabase";
import { validateCv } from "@/lib/server/cv";
export async function POST(request: Request) {
  if (
    !(await getContent()).settings.visibility.careers ||
    !formsEnabled("careers")
  )
    return NextResponse.json(
      { error: "Applications are not open yet." },
      { status: 503 },
    );
  if (!sameOrigin(request))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    if (Number(request.headers.get("content-length")) > 6 * 1024 * 1024)
      return NextResponse.json(
        { error: "CV exceeds the size limit." },
        { status: 413 },
      );
    const days = Number(process.env.RECRUITMENT_RETENTION_DAYS);
    if (!Number.isInteger(days) || days < 1 || days > 3650)
      throw new Error("Retention not configured");
    const form = await request.formData();
    const value = careerSchema.parse({
      ...Object.fromEntries(form),
      consent: form.get("consent") === "on",
    });
    await checkAbuse(String(form.get("turnstileToken") ?? ""), value.email);
    const file = form.get("cv");
    if (!(file instanceof File)) throw new Error("CV required");
    const bytes = await validateCv(file);
    const path = `${randomUUID()}.${file.type === "application/pdf" ? "pdf" : "docx"}`;
    const db = serviceClient();
    const uploaded = await db.storage
      .from("recruitment-quarantine")
      .upload(path, bytes, { contentType: file.type, upsert: false });
    if (uploaded.error) throw uploaded.error;
    const saved = await db
      .from("submissions")
      .insert({
        kind: "careers",
        data: value,
        cv_path: path,
        cv_scan_status: "pending",
        retention_expires_at: new Date(
          Date.now() + days * 86400000,
        ).toISOString(),
      })
      .select("id")
      .single();
    if (saved.error) {
      await db.storage.from("recruitment-quarantine").remove([path]);
      throw saved.error;
    }
    // The scanner must fetch the private object with its own restricted service identity.
    try {
      const scan = await fetch(process.env.CV_SCANNER_URL!, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.CV_SCANNER_SECRET}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          applicationId: saved.data.id,
          bucket: "recruitment-quarantine",
          path,
          callback: `${process.env.NEXT_PUBLIC_SITE_URL}/api/scanner/callback`,
        }),
        signal: AbortSignal.timeout(10000),
      });
      if (!scan.ok) throw new Error("Scan unavailable");
    } catch {
      await db
        .from("submissions")
        .update({ cv_scan_status: "error" })
        .eq("id", saved.data.id);
    }
    return NextResponse.json({
      message:
        "Your application has been received. The CV is quarantined pending security checks.",
    });
  } catch {
    return NextResponse.json(
      {
        error:
          "The application could not be accepted. Please check your details and CV, then try again.",
      },
      { status: 400 },
    );
  }
}
