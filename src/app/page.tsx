import { ApplicationExplorer } from "@/components/explorer/application-explorer";
import { HomeSections } from "@/components/home-sections";
import { getContent } from "@/lib/server/content-repository";
import { pageMetadata } from "@/lib/seo";
export const revalidate = 60;
export const metadata = pageMetadata(
  "Software with purpose",
  "Explore intelligent applications and digital utilities from Youtility Software.",
  "/",
);
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ app?: string }>;
}) {
  const { applications: apps, settings } = await getContent();
  const { app } = await searchParams;
  return (
    <>
      <ApplicationExplorer
        apps={apps}
        settings={settings}
        initialId={app}
        homeHero
      />
      <HomeSections apps={apps} settings={settings} />
    </>
  );
}
