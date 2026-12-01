import type { Product } from "./schemas";
// Client-safe helpers: never import raw content into a client component.
export const statusLabels: Record<Product["status"], string> = {
  released: "Released",
  "coming-soon": "Coming soon",
  "in-development": "In development",
  beta: "Beta",
  hidden: "Hidden",
};
export function filterProducts(
  apps: Product[],
  query: string,
  category: string,
  status: string,
  platform: string,
) {
  return apps
    .filter(
      (app) => app.status !== "hidden" && app.publicationStatus === "published",
    )
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .filter(
      (app) =>
        `${app.name} ${app.shortDescription}`
          .toLowerCase()
          .includes(query.trim().toLowerCase()) &&
        (!category || app.category === category) &&
        (!status || app.status === status) &&
        (!platform || !!app.platforms[platform as keyof Product["platforms"]]),
    );
}
