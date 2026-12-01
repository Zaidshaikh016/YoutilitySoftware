import Link from "next/link";
import {
  ApplicationExplorer,
  DevicePreview,
  Reveal,
} from "@/components/explorer/application-explorer";
import { AppCard } from "@/components/products";
import { getContent } from "@/lib/server/content-repository";
import { pageMetadata } from "@/lib/seo";
import { SafeImage } from "@/components/safe-image";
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
      <section className="premium-hero container">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="tiny-square" />
            {c.heroEyebrow}
          </p>
          <h1>
            {c.heroHeadline?.split("\n").map((line, i) => (
              <span key={i}>{line}</span>
            ))}
          </h1>
          <p>{c.heroDescription}</p>
          <div className="button-row">
            <a href="#applications" className="button">
              {c.heroPrimary}
            </a>
            <Link href="/about" className="button secondary">
              {c.heroSecondary}
            </Link>
          </div>
          <div className="hero-footnote">
            <span>Consumer applications</span>
            <span>AI platforms</span>
            <span>Digital utilities</span>
          </div>
        </div>
        <div className="hero-art">
          {settings.heroImage ? (
            <SafeImage
              src={settings.heroImage}
              alt="Youtility applications"
              fill
              sizes="50vw"
            />
          ) : (
            apps[0] && <DevicePreview product={apps[0]} decorative />
          )}
          <span className="hero-art-label">
            YOUTILITY / SOFTWARE WITH PURPOSE
          </span>
        </div>
      </section>
      <ApplicationExplorer apps={apps} settings={settings} initialId={app} />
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
    </>
  );
}
