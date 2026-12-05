import "server-only";
import geoip from "geoip-country";
import { isIP } from "node:net";
export function visitorCountry(request: Request): string | null {
  // Render's trusted edge appends the connecting client; do not trust a client country header.
  const ip = request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim();
  if (!ip || !isIP(ip)) return null;
  try {
    return geoip.lookup(ip)?.country || null;
  } catch {
    return null;
  }
}
