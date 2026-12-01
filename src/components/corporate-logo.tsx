import type { SiteSettings } from "@/lib/content-model";
import { SafeImage } from "./safe-image";
export function CorporateLogo({
  settings,
  compact = false,
  variant = "light",
}: {
  settings: SiteSettings;
  compact?: boolean;
  variant?: "light" | "dark";
}) {
  const src = compact
    ? settings.monogram
    : ((variant === "light" ? settings.logoLight : settings.logoDark) ??
      settings.logo);
  return src ? (
    <span
      className="corporate-image"
      style={{ width: settings.logoSize, borderRadius: settings.logoRadius }}
    >
      <SafeImage
        src={src}
        alt={settings.name}
        width={settings.logoSize}
        height={settings.logoSize}
      />
    </span>
  ) : (
    <span
      className="wordmark"
      aria-hidden="true"
      aria-label={`${settings.name} — temporary typographic logo`}
    >
      <span>YOUTILITY</span>
      <strong>YS</strong>
      <span>SOFTWARE</span>
      <span>LTD</span>
    </span>
  );
}
