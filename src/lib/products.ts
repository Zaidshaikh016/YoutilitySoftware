import rawApps from "@/content/apps.json";
import { appsSchema, type Product } from "./schemas";
export function parseProducts(data: unknown) {
  const result = appsSchema.safeParse(data);
  if (!result.success)
    throw new Error(
      `Invalid apps.json configuration:\n${result.error.message}`,
    );
  return result.data;
}
export function publicProducts(apps: Product[]) {
  return apps
    .filter(
      (app) => app.status !== "hidden" && app.publicationStatus === "published",
    )
    .sort((a, b) => a.displayOrder - b.displayOrder);
}
export const products = publicProducts(parseProducts(rawApps));
export const featuredProducts = products.filter((app) => app.featured);
export const upcomingProducts = products.filter((app) =>
  ["coming-soon", "in-development"].includes(app.status),
);
export const getProduct = (slug: string) =>
  products.find((app) => app.slug === slug);
