import type { NextConfig } from "next";
// Static rendering currently needs inline hydration scripts. Tighten script-src with
// nonce-based dynamic rendering or verified hashes before enabling third-party scripts.
const serviceOrigin = process.env.SUPABASE_URL
  ? new URL(process.env.SUPABASE_URL).origin
  : "";
const csp =
  "default-src 'self'; script-src 'self' 'unsafe-inline'" +
  (process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "") +
  ` https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: ${serviceOrigin}; media-src 'self' blob: https:; font-src 'self'; connect-src 'self' ${serviceOrigin} https://challenges.cloudflare.com; frame-src 'self' about: https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`;
const config: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ["geoip-country"],
  outputFileTracingIncludes: {
    "/*": ["./node_modules/geoip-country/data/**/*"],
  },
  distDir: process.env.NEXT_BUILD_DIR || ".next",
  async redirects() {
    return [
      "youtilitysoftware.co.uk",
      "www.youtilitysoftware.co.uk",
      "www.youtilitysoftware.com",
    ].map((host) => ({
      source: "/:path*",
      has: [{ type: "host" as const, value: host }],
      destination: "https://youtilitysoftware.com/:path*",
      permanent: true,
    }));
  },
  async headers() {
    return [
      ...["/admin/:path*", "/api/admin/:path*"].map((source) => ({
        source,
        headers: [
          { key: "Cache-Control", value: "private, no-store, max-age=0" },
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        ],
      })),
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};
export default config;
