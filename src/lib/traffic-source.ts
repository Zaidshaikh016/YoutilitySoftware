export const trafficSources = [
  "direct",
  "google",
  "bing",
  "duckduckgo",
  "facebook",
  "instagram",
  "x",
  "linkedin",
  "tiktok",
  "youtube",
  "reddit",
  "email",
  "other_social",
  "other_campaign",
  "other_website",
  "unknown",
] as const;
export type TrafficSource = (typeof trafficSources)[number];
export const sourceLabels: Record<TrafficSource, string> = {
  direct: "Direct / unknown",
  google: "Google",
  bing: "Bing",
  duckduckgo: "DuckDuckGo",
  facebook: "Facebook",
  instagram: "Instagram",
  x: "X / Twitter",
  linkedin: "LinkedIn",
  tiktok: "TikTok",
  youtube: "YouTube",
  reddit: "Reddit",
  email: "Email",
  other_social: "Other social",
  other_campaign: "Other campaign",
  other_website: "Other websites",
  unknown: "Not recorded",
};
const aliases: Record<string, TrafficSource> = {
  google: "google",
  bing: "bing",
  duckduckgo: "duckduckgo",
  facebook: "facebook",
  fb: "facebook",
  instagram: "instagram",
  ig: "instagram",
  twitter: "x",
  x: "x",
  linkedin: "linkedin",
  tiktok: "tiktok",
  youtube: "youtube",
  reddit: "reddit",
  email: "email",
  newsletter: "email",
};
const domains: [string, TrafficSource][] = [
  ["google.com", "google"],
  ["google.co.uk", "google"],
  ["bing.com", "bing"],
  ["duckduckgo.com", "duckduckgo"],
  ["facebook.com", "facebook"],
  ["fb.com", "facebook"],
  ["instagram.com", "instagram"],
  ["twitter.com", "x"],
  ["x.com", "x"],
  ["t.co", "x"],
  ["linkedin.com", "linkedin"],
  ["lnkd.in", "linkedin"],
  ["tiktok.com", "tiktok"],
  ["youtube.com", "youtube"],
  ["youtu.be", "youtube"],
  ["reddit.com", "reddit"],
];
const sourceKey = "ys-source-v1";
// Only a fixed category leaves the browser; never the URL, query, or referrer.
export function trafficSource(
  referrer: string,
  href: string,
  storage?: Pick<Storage, "getItem" | "setItem">,
): TrafficSource {
  let source: TrafficSource | null = null;
  try {
    const url = new URL(href);
    const tag = url.searchParams.get("utm_source")?.toLowerCase().slice(0, 80);
    const medium = url.searchParams
      .get("utm_medium")
      ?.toLowerCase()
      .slice(0, 80);
    if (tag || medium)
      source = Object.hasOwn(aliases, tag || "")
        ? aliases[tag!]
        : medium === "email"
          ? "email"
          : medium === "social" || medium === "social-media"
            ? "other_social"
            : "other_campaign";
    if (!source && referrer) {
      const ref = new URL(referrer);
      const internal = [
        url.hostname,
        "youtilitysoftware.com",
        "www.youtilitysoftware.com",
        "youtilitysoftware.co.uk",
        "www.youtilitysoftware.co.uk",
      ];
      if (
        ["http:", "https:"].includes(ref.protocol) &&
        !internal.includes(ref.hostname)
      )
        source =
          domains.find(
            ([host]) =>
              ref.hostname === host || ref.hostname.endsWith("." + host),
          )?.[1] || "other_website";
    }
  } catch {
    /* Unavailable or malformed referrer. */
  }
  try {
    if (!source && storage) {
      const saved = storage.getItem(sourceKey);
      if (trafficSources.includes(saved as TrafficSource))
        source = saved as TrafficSource;
    }
    source = source || "direct";
    storage?.setItem(sourceKey, source);
  } catch {
    source = source || "direct";
  }
  return source || "direct";
}
export function forgetTrafficSource(storage: Pick<Storage, "removeItem">) {
  try {
    storage.removeItem(sourceKey);
  } catch {
    /* Storage disabled. */
  }
}
