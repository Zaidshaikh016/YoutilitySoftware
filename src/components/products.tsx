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
  Smartphone,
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
    <span className="app-icon">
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
            target="_blank"
            rel="noopener noreferrer"
          >
            {platform === "web" ? (
              <Globe size={16} />
            ) : (
              <Smartphone size={16} />
            )}{" "}
            {platform === "android"
              ? "Google Play"
              : platform === "ios"
                ? "App Store"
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
          const Icon = icons[feature.icon];
          return (
            <article key={feature.title}>
              <Icon size={24} aria-hidden="true" />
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
