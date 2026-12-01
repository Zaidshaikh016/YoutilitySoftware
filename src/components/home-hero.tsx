"use client";
import Link from "next/link";
import { DevicePreview } from "./explorer/application-explorer";
import { InstallBadge, StoreButtons } from "./products";
import type { Product } from "@/lib/schemas";
import type { SiteSettings } from "@/lib/content-model";
export function HomeHero({
  product,
  settings,
}: {
  product: Product;
  settings: SiteSettings;
}) {
  const c = settings.copy;
  return (
    <section
      className="premium-hero container"
      data-hero-application={product.id}
    >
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
        {product && (
          <>
            <InstallBadge product={product} />
            <StoreButtons product={product} />
          </>
        )}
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
        <DevicePreview product={product} decorative />
        <span className="hero-art-label">
          YOUTILITY / SOFTWARE WITH PURPOSE
        </span>
      </div>
    </section>
  );
}
