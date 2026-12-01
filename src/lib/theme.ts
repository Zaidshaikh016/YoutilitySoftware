import type { CSSProperties } from "react";
import { themeSchema, type AppTheme } from "./content-model";
/** Keep colour concentrated around brand details, with neutral reading surfaces. */
export function brandTheme(accent: string): AppTheme {
  return themeSchema.parse({
    background: "#090a0d",
    backgroundType: "solid",
    gradientStart: "#15171c",
    gradientEnd: "#090a0d",
    accent,
    card: "#15161a",
    border: "#303239",
    text: "#fafafa",
    muted: "#b9bbc3",
    button: "#f5f5f7",
    buttonText: "#111216",
  });
}
export function resolveTheme(
  overrides: Partial<AppTheme>,
  defaults?: AppTheme,
) {
  return themeSchema.parse({ ...defaults, ...overrides });
}
export function themeVariables(t: AppTheme): CSSProperties {
  return {
    "--app-bg": t.background,
    "--app-text": t.text,
    "--app-muted": t.muted,
    "--app-accent": t.accent,
    "--app-card": t.card,
    "--app-card-opacity": t.cardOpacity,
    "--app-border": t.border,
    "--app-button": t.button,
    "--app-button-text": t.buttonText,
    "--app-blur": `${t.blur}px`,
    "--app-radius": `${t.radius}px`,
    "--app-logo-radius": `${t.logoRadius}px`,
    "--app-space": `${t.spacing}px`,
  } as CSSProperties;
}
export function backgroundStyle(t: AppTheme): CSSProperties {
  return {
    backgroundColor: t.background,
    backgroundImage:
      t.backgroundType === "gradient"
        ? `linear-gradient(${t.gradientAngle}deg, ${t.gradientStart}, ${t.gradientEnd})`
        : t.backgroundType === "image" && t.backgroundImage
          ? `url("${t.backgroundImage}")`
          : undefined,
    backgroundSize: t.imageSize,
    backgroundPosition: `${t.focalX}% ${t.focalY}%`,
  };
}
