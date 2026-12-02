import { z } from "zod";
export const analyticsEventSchema = z
  .object({
    id: z.string().uuid(),
    visitorId: z.string().uuid().nullable().default(null),
    kind: z.enum(["page_view", "install_click"]),
    path: z
      .string()
      .max(160)
      .regex(/^\/(?:[a-z0-9-]+\/?)*$/),
    newVisit: z.boolean().default(false),
    appId: z.string().max(100).nullable().default(null),
    platform: z.enum(["android", "ios", "web"]).nullable().default(null),
  })
  .strict()
  .superRefine((event, ctx) => {
    if (
      event.kind === "install_click"
        ? !event.appId || !event.platform || event.newVisit
        : event.appId !== null || event.platform !== null
    )
      ctx.addIssue({ code: "custom", message: "Invalid event dimensions" });
  });
export type AnalyticsSummary = {
  startedAt: string | null;
  today: { visitors: number; visits: number; views: number; clicks: number };
  allTime: { visitors: number; visits: number; views: number; clicks: number };
  days: {
    day: string;
    visitors: number;
    visits: number;
    views: number;
    clicks: number;
  }[];
  apps: { appId: string; platform: string; today: number; allTime: number }[];
  pages: { path: string; today: number; allTime: number }[];
};
