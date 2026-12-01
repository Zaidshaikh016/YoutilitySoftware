import "server-only";
import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { appsSchema, type Product } from "../schemas";
import { settingsSchema, jobSchema } from "../content-model";
import apps from "@/content/apps.json";
import settings from "@/content/settings.json";
import jobs from "@/content/jobs.json";
import { z } from "zod";
export const fallbackSettings = settingsSchema.parse(settings);
export function visibleApplications(data: Product[]) {
  return data
    .filter((a) => a.publicationStatus === "published" && a.status !== "hidden")
    .map((a) => ({
      ...a,
      reviews: a.reviews.filter(
        (r) =>
          !r.isPlaceholder &&
          r.applicationId === a.id &&
          r.publicationStatus === "published" &&
          r.permissionConfirmed,
      ),
    }))
    .sort((a, b) => a.displayOrder - b.displayOrder);
}
export const getContent = cache(async () => {
  if (!process.env.SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
    return {
      applications: visibleApplications(appsSchema.parse(apps)),
      settings: fallbackSettings,
      jobs: z.array(jobSchema).parse(jobs),
    };
  // Use the anonymous role even on the server: RLS is the publication boundary.
  const db = createClient(
    process.env.SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      auth: { persistSession: false },
      global: {
        fetch: (url, init) => fetch(url, { ...init, cache: "no-store" }),
      },
    },
  );
  const [appResult, settingsResult, jobsResult] = await Promise.all([
    db.from("published_applications").select("document"),
    db
      .from("website_settings")
      .select("published")
      .eq("id", "global")
      .maybeSingle(),
    db.from("job_listings").select("document").eq("active", true),
  ]);
  if (appResult.error || settingsResult.error || jobsResult.error)
    throw new Error("Published content is temporarily unavailable");
  return {
    applications: visibleApplications(
      appsSchema.parse((appResult.data ?? []).map((r) => r.document)),
    ),
    settings: settingsResult.data?.published
      ? settingsSchema.parse(settingsResult.data.published)
      : fallbackSettings,
    jobs: z
      .array(jobSchema)
      .parse((jobsResult.data ?? []).map((r) => r.document)),
  };
});
