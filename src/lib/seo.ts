import type { Metadata } from "next";
export const siteUrl = (() => {
  const raw = process.env.NEXT_PUBLIC_SITE_URL;
  if (!raw) return null;
  const url = new URL(raw);
  if (!["http:", "https:"].includes(url.protocol))
    throw new Error("NEXT_PUBLIC_SITE_URL must be an HTTP(S) origin");
  return url.origin;
})();
export function pageMetadata(
  title: string,
  description: string,
  path: string,
): Metadata {
  return {
    title,
    description,
    ...(siteUrl
      ? {
          alternates: { canonical: `${siteUrl}${path}` },
          openGraph: {
            title,
            description,
            url: `${siteUrl}${path}`,
            type: "website",
            images: [`${siteUrl}/opengraph-image`],
          },
        }
      : {}),
  };
}
