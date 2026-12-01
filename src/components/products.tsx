import Link from "next/link";
import {
  Brain,
  Check,
  Camera,
  Heart,
  Image as ImageIcon,
  MessageCircle,
  Globe,
  Smartphone,
} from "lucide-react";
import type { Product } from "@/lib/schemas";
import { statusLabels } from "@/lib/product-display";
import { SafeImage } from "./safe-image";
export const icons = {
  check: Check,
  brain: Brain,
  camera: Camera,
  heart: Heart,
  image: ImageIcon,
  message: MessageCircle,
};
export function AppIcon({ product }: { product: Product }) {
  const Icon = icons[product.features[0]?.icon ?? "check"];
  return (
    <span className="app-icon">
      {product.logo ? (
        <SafeImage src={product.logo} alt="" width={64} height={64} />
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
      className={`product-art art-${product.slug} ${large ? "art-large" : ""}`}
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
            <span>{product.tagline}</span>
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
                : "Open web app"}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ))}
      {product.status === "released" && !links.length && (
        <p className="muted availability">
          Installation links will be added when confirmed.
        </p>
      )}
      {product.status === "beta" && product.betaUrl && (
        <a
          className="button"
          href={product.betaUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Request beta access
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}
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
            Discover {product.name}
          </Link>
          {["coming-soon", "in-development"].includes(product.status) && (
            <Link
              className="text-link"
              href={`/products/${product.slug}#interest`}
            >
              Register interest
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
      {product.features.map((feature) => {
        const Icon = icons[feature.icon];
        return (
          <article key={feature.title}>
            <Icon size={24} aria-hidden="true" />
            <h3>{feature.title}</h3>
            <span className="category">
              {feature.availability === "planned"
                ? "Planned capability"
                : "Available capability"}
            </span>
            <p>{feature.description}</p>
          </article>
        );
      })}
    </div>
  );
}
