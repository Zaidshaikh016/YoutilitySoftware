"use client";
import Link from "next/link";
import { useWebsiteCopy } from "./website-copy";
import {
  Brain,
  Check,
  Camera,
  Activity,
  Footprints,
  Droplet,
  ScanLine,
  Utensils,
  Scale,
  NotebookPen,
  UserRound,
  Image as ImageIcon,
  MessageCircle,
  Globe,
} from "lucide-react";
import type { Product } from "@/lib/schemas";
import { statusLabels } from "@/lib/product-display";
import { SafeImage } from "./safe-image";
import { resolveTheme, themeVariables, backgroundStyle } from "@/lib/theme";
export const icons = {
  check: Check,
  brain: Brain,
  camera: Camera,
  heart: Activity, // Backward compatibility for previously saved feature documents.
  activity: Activity,
  footprints: Footprints,
  droplet: Droplet,
  scan: ScanLine,
  utensils: Utensils,
  scale: Scale,
  notebook: NotebookPen,
  user: UserRound,
  image: ImageIcon,
  message: MessageCircle,
};
export function AppIcon({ product }: { product: Product }) {
  const Icon = icons[product.features[0]?.icon ?? "check"];
  const logo = product.logo ?? product.logoLight ?? product.logoDark;
  return (
    <span
      className={`app-icon${logo ? " has-brand-logo" : ""}`}
      style={themeVariables(resolveTheme(product.theme))}
    >
      {logo ? (
        <SafeImage src={logo} alt="" width={64} height={64} />
      ) : (
        <Icon aria-hidden="true" />
      )}
    </span>
  );
}
export function ProductStatus({ product }: { product: Product }) {
  return <span className="status">{statusLabels[product.status]}</span>;
}
export function ProductArt({
  product,
  large = false,
}: {
  product: Product;
  large?: boolean;
}) {
  return (
    <div
      className={`product-art ${large ? "art-large" : ""}`}
      style={{
        ...themeVariables(resolveTheme(product.theme)),
        ...backgroundStyle(resolveTheme(product.theme)),
        color: resolveTheme(product.theme).text,
      }}
    >
      {product.heroImage ? (
        <SafeImage
          src={product.heroImage}
          alt={`${product.name} promotional image`}
          fill
          sizes="(max-width: 700px) 100vw, 60vw"
        />
      ) : (
        <>
          <div className="concept-symbol" aria-hidden="true">
            <AppIcon product={product} />
          </div>
          <div className="art-type" aria-hidden="true">
            {product.name}
            {product.taglineVisible && product.tagline && (
              <span>{product.tagline}</span>
            )}
          </div>
          <span className="concept-caption">
            Product concept · Illustrative visual
          </span>
        </>
      )}
    </div>
  );
}
export function InstallBadge({ product }: { product: Product }) {
  return product.installBadge ? (
    <p className="install-badge">{product.installBadge}</p>
  ) : null;
}
function StoreIcon({ platform }: { platform: string }) {
  if (platform === "web") return <Globe size={22} aria-hidden="true" />;
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      {platform === "ios" ? (
        <path d="M17.05 12.54c.03 3.1 2.72 4.13 2.75 4.14-.02.07-.43 1.47-1.42 2.92-.86 1.25-1.75 2.5-3.15 2.53-1.37.03-1.81-.81-3.38-.81-1.57 0-2.06.78-3.36.84-1.35.05-2.37-1.36-3.24-2.6-1.77-2.55-3.12-7.2-1.3-10.34.9-1.56 2.51-2.55 4.26-2.58 1.33-.03 2.58.89 3.38.89.8 0 2.3-1.1 3.88-.94.66.03 2.51.27 3.7 2.01-.1.06-2.21 1.29-2.19 3.94ZM14.49 5c.72-.87 1.2-2.07 1.07-3.27-1.03.04-2.28.68-3.02 1.55-.66.76-1.24 1.97-1.08 3.13 1.15.09 2.32-.58 3.03-1.41Z" />
      ) : (
        <>
          <path d="M5 10h14v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-8Zm0-1a7 7 0 0 1 14 0H5Z" />
          <path
            d="m7 3-1-2m11 2 1-2M2 11v6m20-6v6M8 19v3m8-3v3"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="9" cy="6" r="1" fill="var(--app-button, #fff)" />
          <circle cx="15" cy="6" r="1" fill="var(--app-button, #fff)" />
        </>
      )}
    </svg>
  );
}
export function StoreButtons({ product }: { product: Product }) {
  const copy = useWebsiteCopy();
  const links = Object.entries(product.platforms).filter(([, url]) => url);
  return (
    <div className="store-links">
      {product.status === "released" &&
        links.map(([platform, url]) => (
          <a
            className="button small"
            key={platform}
            href={url!}
            data-install-app={product.id}
            data-install-platform={platform}
            aria-label={
              platform === "android"
                ? "Download for Android on Google Play (opens in a new tab)"
                : platform === "ios"
                  ? "Download for iOS on the App Store (opens in a new tab)"
                  : undefined
            }
            target="_blank"
            rel="noopener noreferrer"
          >
            <StoreIcon platform={platform} />{" "}
            {platform === "android"
              ? "Download for Android"
              : platform === "ios"
                ? "Download for iOS"
                : copy.openWebApp || "Open web app"}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ))}
      {product.status === "released" && !links.length && (
        <p className="muted availability">
          {copy.installationPending ||
            "Installation links will be added when confirmed."}
        </p>
      )}
      {product.status === "beta" && product.betaUrl && (
        <a
          className="button"
          href={product.betaUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {copy.betaAccess || "Request beta access"}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}
      {product.status === "released" &&
        product.otherLinks?.map((link) => (
          <a
            key={link.url}
            className="button small"
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {link.label}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ))}
    </div>
  );
}
export function AppCard({
  product,
  showcase = false,
}: {
  product: Product;
  showcase?: boolean;
}) {
  const copy = useWebsiteCopy();
  return (
    <article className={`app-card ${showcase ? "showcase-card" : ""}`}>
      <Link href={`/products/${product.slug}`} tabIndex={-1} aria-hidden="true">
        <ProductArt product={product} />
      </Link>
      <div className="card-content">
        <div className="card-heading">
          <h3>
            <Link href={`/products/${product.slug}`}>{product.name}</Link>
          </h3>
          <ProductStatus product={product} />
        </div>
        <p className="category">{product.category}</p>
        <p>{product.shortDescription}</p>
        <div className="card-actions">
          <Link className="text-link" href={`/products/${product.slug}`}>
            {copy.discoverApplication || "Discover"} {product.name}
          </Link>
          {["coming-soon", "in-development"].includes(product.status) && (
            <Link
              className="text-link"
              href={`/products/${product.slug}#interest`}
            >
              {copy.registerInterest || "Register interest"}
            </Link>
          )}
        </div>
        <StoreButtons product={product} />
      </div>
    </article>
  );
}
export function FeatureGrid({ product }: { product: Product }) {
  return (
    <div className="feature-grid">
      {product.features
        .filter((f) => f.visible)
        .sort((a, b) => a.displayOrder - b.displayOrder)
        .map((feature) => {
          return (
            <article key={feature.title}>
              <span className="feature-tick" aria-hidden="true">
                <Check size={24} strokeWidth={3} />
              </span>
              {feature.image && (
                <SafeImage
                  src={feature.image}
                  alt={feature.title}
                  width={600}
                  height={400}
                />
              )}
              <h3>{feature.title}</h3>
              <span className="category">
                {feature.availability === "planned"
                  ? "Planned capability"
                  : "Available capability"}
              </span>
              <p>{feature.description}</p>
              {feature.link && (
                <a
                  className="text-link"
                  href={feature.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Learn more
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
            </article>
          );
        })}
    </div>
  );
}
