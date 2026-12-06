import type { SiteSettings } from "./content-model";

export const socialPlatforms = [
  { id: "linkedin", label: "LinkedIn", colour: "#0a66c2" },
  { id: "instagram", label: "Instagram", colour: "#d9469b" },
  { id: "tiktok", label: "TikTok", colour: "#25c7cc" },
  { id: "x", label: "X", colour: "#b9bdc8" },
  { id: "github", label: "GitHub", colour: "#a995ef" },
] as const;
export type SocialPlatform = (typeof socialPlatforms)[number]["id"];
export function socialUrl(
  links: SiteSettings["socialLinks"],
  id: SocialPlatform,
) {
  const value = links.find(
    (link) => link.label.trim().toLowerCase() === id,
  )?.url;
  // Editor drafts may contain incomplete URLs; never turn them into unsafe links.
  try {
    return value && new URL(value).protocol === "https:" ? value : null;
  } catch {
    return null;
  }
}
