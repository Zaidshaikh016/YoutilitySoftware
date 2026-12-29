import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.redirect("https://checkmate-command-centre.vercel.app/", {
    status: 302,
    headers: {
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
