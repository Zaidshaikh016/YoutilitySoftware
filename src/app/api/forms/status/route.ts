import { NextResponse } from "next/server";
import { formsEnabled } from "@/lib/server/submissions";
export function GET() {
  return NextResponse.json({
    enabled: Object.fromEntries(
      ["contact", "feedback", "interest", "subscribe", "careers"].map((k) => [
        k,
        formsEnabled(k),
      ]),
    ),
    siteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? null,
  });
}
