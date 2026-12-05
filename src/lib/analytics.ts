import { z } from "zod";
import { trafficSources, type TrafficSource } from "./traffic-source";
export const analyticsEventSchema = z
  .object({
    id: z.string().uuid(),
    source: z.enum(trafficSources).default("unknown"),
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
  hours?: { hour: string; views: number; interactions: number }[];
  appViews?: {
    appId: string;
    today: number;
    allTime: number;
    visitors: number;
  }[];
  countries?: { country: string; views: number; visitors: number }[];
  messages?: { id: string; views: number; visitors: number }[];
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
  sources?: {
    source: TrafficSource;
    todayVisitors: number;
    allTimeVisitors: number;
    todayViews: number;
    allTimeViews: number;
    todayClicks: number;
    allTimeClicks: number;
  }[];
  pages: { path: string; today: number; allTime: number }[];
};
