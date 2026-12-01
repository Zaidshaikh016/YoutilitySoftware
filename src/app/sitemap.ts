import type { MetadataRoute } from "next";
import { getContent } from "@/lib/server/content-repository";
import { siteUrl } from "@/lib/seo";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { applications: products } = await getContent();
  return siteUrl
    ? [
        "",
        "/products",
        "/upcoming",
        "/about",
        "/careers",
        "/contact",
        "/privacy",
        "/terms",
        "/legal",
        ...products
          .filter((p) => p.seo.index)
          .map((p) => `/products/${p.slug}`),
      ].map((path) => ({ url: `${siteUrl}${path}` }))
    : [];
}
