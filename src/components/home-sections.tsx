import Link from "next/link";
import { Reveal } from "./explorer/application-explorer";
import { AppCard } from "./products";
import type { Product } from "@/lib/schemas";
import type { SiteSettings } from "@/lib/content-model";
import { SocialCarousel } from "./social-carousel";
export function HomeSections({
  apps,
  settings,
}: {
  apps: Product[];
  settings: SiteSettings;
}) {
  const c = settings.copy;
  return (
    <>
      <SocialCarousel links={settings.socialLinks} />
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
