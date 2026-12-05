import { CampaignManager } from "../../src/components/admin/campaign-manager";
import React from "react";
import { createRoot } from "react-dom/client";
import { ContentManager } from "../../src/components/admin/content-manager";
import { AnalyticsDashboard } from "../../src/components/admin/analytics-dashboard";
import { AdminLogin } from "../../src/components/admin/login";
import { ApplicationExplorer } from "../../src/components/explorer/application-explorer";
import { appsSchema } from "../../src/lib/schemas";
import { settingsSchema, reviewSchema } from "../../src/lib/content-model";
import appsJson from "../../src/content/apps.json";
import settingsJson from "../../src/content/settings.json";
const apps = appsSchema.parse(appsJson),
  settings = settingsSchema.parse(settingsJson);
const fixture = {
  ...apps[0],
  presentation: "tabs" as const,
  reviews: Array.from({ length: 8 }, (_, i) =>
    reviewSchema.parse({
      id: `test-${i}`,
      applicationId: apps[0].id,
      username: `Synthetic test user ${i}`,
      text: `Synthetic review fixture ${i}; never public content.`,
      rating: 4,
      source: "Test only",
      featured: true,
      publicationStatus: "published",
      permissionConfirmed: true,
      displayOrder: i,
    }),
  ),
};
createRoot(document.getElementById("root")!).render(
  location.pathname.endsWith("campaigns") ? (
    <CampaignManager local={false} applications={apps} settings={settings} />
  ) : location.pathname.endsWith("login") ? (
    <AdminLogin />
  ) : location.pathname.endsWith("analytics") ? (
    <AnalyticsDashboard local={false} names={{ checkmate: "Checkmate" }} />
  ) : location.pathname.endsWith("admin") ? (
    <ContentManager
      initialApps={apps.map((document) => ({
        document,
        revision: 0,
        state: document.publicationStatus,
      }))}
      initialSettings={settings}
      initialJobs={[]}
      local
    />
  ) : (
    <ApplicationExplorer
      apps={[
        location.pathname.endsWith("samples")
          ? {
              ...fixture,
              reviews: [
                reviewSchema.parse({
                  id: "design-sample",
                  applicationId: fixture.id,
                  username: "Sample review",
                  text: "Placeholder for design only.",
                  source: "Design placeholder",
                  rating: 5,
                  featured: true,
                  isPlaceholder: true,
                }),
              ],
            }
          : fixture,
        ...apps.slice(1),
      ]}
      settings={settings}
      initialId={fixture.id}
      preview
    />
  ),
);
