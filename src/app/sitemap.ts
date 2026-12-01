import type { MetadataRoute } from "next";
import { products } from "@/lib/products";
import { siteUrl } from "@/lib/seo";
export default function sitemap(): MetadataRoute.Sitemap {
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
        ...products.map((p) => `/products/${p.slug}`),
      ].map((path) => ({ url: `${siteUrl}${path}` }))
    : [];
}
