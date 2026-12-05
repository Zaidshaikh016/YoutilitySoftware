import { z } from "zod";
export const campaignSchema = z
  .object({
    id: z.string().uuid(),
    revision: z.number().int().nonnegative(),
    title: z.string().trim().min(1).max(120),
    body: z.string().trim().min(1).max(1500),
    position: z.enum(["center", "top", "bottom-right"]),
    countries: z.array(z.string().regex(/^[A-Z]{2}$/)).max(250),
    paths: z
      .array(
        z
          .string()
          .max(160)
          .regex(/^\/(?:[a-z0-9-]+\/?)*$/),
      )
      .max(50),
    status: z.enum(["draft", "active", "recalled"]),
  })
  .strict();
export type Campaign = z.infer<typeof campaignSchema>;
export function matchesCampaign(
  c: Campaign,
  path: string,
  country: string | null,
) {
  return (
    c.status === "active" &&
    (!c.paths.length || c.paths.includes(path)) &&
    (!c.countries.length || (!!country && c.countries.includes(country)))
  );
}
export const messageTemplates = [
  {
    name: "Welcome",
    title: "Welcome to Youtility",
    body: "Discover useful apps built for everyday life.",
  },
  {
    name: "Product update",
    title: "Something new is here",
    body: "Explore the latest improvements to our applications.",
  },
  {
    name: "Announcement",
    title: "A message from Youtility",
    body: "Add your announcement here.",
  },
];
