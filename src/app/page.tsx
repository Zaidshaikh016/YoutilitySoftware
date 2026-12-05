import Link from "next/link";
import {
  ApplicationExplorer,
  Reveal,
} from "@/components/explorer/application-explorer";
import { AppCard } from "@/components/products";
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
  const c = settings.copy;
  const { app } = await searchParams;
  return (
    <>
      <ApplicationExplorer
        apps={apps}
        settings={settings}
        initialId={app}
        homeHero
      />
      <section className="container section">
        <Reveal>
          <div className="section-heading">
            <div>
              <p className="eyebrow">In development</p>
              <h2>{c.upcomingTitle}</h2>
            </div>
            <p>{c.upcomingDescription}</p>
          </div>
          <div className="product-grid">
            {apps
              .filter((a) =>
                ["coming-soon", "in-development"].includes(a.status),
              )
              .map((a) => (
                <AppCard key={a.id} product={a} />
              ))}
          </div>
        </Reveal>
      </section>
      {settings.visibility.about && (
        <section className="company-section container section">
          <p className="eyebrow">Youtility Software Ltd</p>
          <Reveal>
            <h2>{c.companyTitle}</h2>
            <p>{c.companyDescription}</p>
            <Link className="text-link" href="/about">
              {c.companyButton}
            </Link>
          </Reveal>
        </section>
      )}
      {settings.visibility.careers && (
        <section className="career-band">
          <div className="container">
            <div>
              <h2>{c.careersTitle}</h2>
              <p>{c.careersDescription}</p>
            </div>
            <Link className="button" href="/careers">
              {c.careersButton}
            </Link>
          </div>
        </section>
      )}
    </>
  );
}
