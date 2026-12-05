import { notFound } from "next/navigation";
import { getAdministrator, backendConfigured } from "@/lib/server/supabase";
import { getContent } from "@/lib/server/content-repository";
import { ContentManager } from "@/components/admin/content-manager";
import { AdminLogin } from "@/components/admin/login";
import { appsSchema } from "@/lib/schemas";
import { settingsSchema, jobSchema } from "@/lib/content-model";
import { z } from "zod";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Content Manager",
  robots: { index: false, follow: false },
};
export default async function Admin() {
  const configured = backendConfigured();
  const local =
    process.env.NODE_ENV === "development" &&
    process.env.ADMIN_LOCAL_PREVIEW === "true";
  if (!configured && !local)
    return (
      <section className="admin-lock">
        <p className="eyebrow">Youtility Content Manager</p>
        <h1>Secure setup required.</h1>
        <p>
          Administration is unavailable until the website’s dedicated Supabase
          project and administrator access have been configured.
        </p>
        <p>No public registration or production mock editor is available.</p>
      </section>
    );
  if (local && !configured) {
    const data = await getContent();
    return (
      <ContentManager
        initialApps={data.applications.map((document) => ({
          document,
          revision: 0,
          state: "draft",
        }))}
        initialSettings={data.settings}
        initialJobs={data.jobs}
        local
      />
    );
  }
  const admin = await getAdministrator();
  if (!admin) return <AdminLogin />;
  const [apps, settings, jobs] = await Promise.all([
    admin.client.from("applications").select("*").order("created_at"),
    admin.client
      .from("website_settings")
      .select("*")
      .eq("id", "global")
      .maybeSingle(),
    admin.client.from("job_listings").select("document"),
  ]);
  if (apps.error || settings.error || jobs.error) notFound();
  const fallback = await getContent();
  return (
    <ContentManager
      initialApps={(apps.data ?? []).map((a) => ({
        document: appsSchema.element.parse(a.draft),
        revision: a.revision,
        state: a.state,
      }))}
      initialSettings={
        settings.data
          ? settingsSchema.parse(settings.data.draft)
          : fallback.settings
      }
      initialJobs={z
        .array(jobSchema)
        .parse((jobs.data ?? []).map((j) => j.document))}
      local={false}
      publishedContent={{
        applications: fallback.applications,
        settings: fallback.settings,
      }}
    />
  );
}
