import Link from "next/link";
import { notFound } from "next/navigation";
import { products, getProduct } from "@/lib/products";
import { pageMetadata } from "@/lib/seo";
import {
  AppIcon,
  ProductStatus,
  ProductArt,
  StoreButtons,
  FeatureGrid,
  AppCard,
} from "@/components/products";
import { ScreenshotGallery } from "@/components/gallery";
import { FormPreview } from "@/components/forms";
export const dynamicParams = false;
export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = getProduct(slug);
  return p
    ? {
        ...pageMetadata(p.name, p.seo.description, `/products/${p.slug}`),
        title: { absolute: p.seo.title },
      }
    : {};
}
export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();
  const upcoming = ["coming-soon", "in-development"].includes(p.status);
  return (
    <>
      <section className="container product-intro">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link href="/products">Products</Link>
          <span>/</span>
          <span aria-current="page">{p.name}</span>
        </nav>
        <div className="product-title-row">
          <AppIcon product={p} />
          <span className="eyebrow">{p.category}</span>
          <ProductStatus product={p} />
        </div>
        <h1>{p.name}</h1>
        <h2>{p.tagline}</h2>
        <p className="intro-copy">{p.shortDescription}</p>
        <StoreButtons product={p} />
        {upcoming && (
          <Link href="#interest" className="button">
            Register interest
          </Link>
        )}
      </section>
      <div className="container">
        <ProductArt product={p} large />
      </div>
      <section className="container section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Thoughtfully considered</p>
            <h2>Meet {p.name}.</h2>
          </div>
          <p>{p.description}</p>
        </div>
        {p.id === "vitai" && (
          <p className="inline-note">
            A wellness product concept, not a diagnostic or medical service.
          </p>
        )}
        {p.id === "picture-perfect" && (
          <p className="inline-note">
            Photo requirements vary. Acceptance by government agencies is not
            guaranteed.
          </p>
        )}
        <FeatureGrid product={p} />
      </section>
      <section className="container section-bottom">
        <ScreenshotGallery screenshots={p.screenshots} />
      </section>
      {upcoming && (
        <section className="light-section section" id="interest">
          <div className="container split-section">
            <div>
              <p className="eyebrow">Stay in the loop</p>
              <h2>
                Be part of
                <br />
                what comes next.
              </h2>
              <p>
                Launch notifications for {p.name} only. This is separate from
                the company mailing list.
              </p>
            </div>
            <FormPreview kind="interest" productId={p.id} />
          </div>
        </section>
      )}
      <section className="container support-section">
        <h2>Product information</h2>
        {p.supportEmail ? (
          <a href={`mailto:${p.supportEmail}`}>Contact product support</a>
        ) : (
          <p>
            Dedicated support details will be added when confirmed. For company
            enquiries, <Link href="/contact">contact Youtility</Link>.
          </p>
        )}
        {p.privacyPolicyUrl && (
          <a
            href={p.privacyPolicyUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Product privacy policy (opens in a new tab)
          </a>
        )}
      </section>
      <section className="container section-bottom">
        <div className="section-heading">
          <h2>Keep exploring.</h2>
          <Link className="text-link" href="/products">
            All products
          </Link>
        </div>
        <div className="product-grid related-grid">
          {products
            .filter((other) => other.id !== p.id)
            .slice(0, 2)
            .map((other) => (
              <AppCard key={other.id} product={other} />
            ))}
        </div>
      </section>
    </>
  );
}
