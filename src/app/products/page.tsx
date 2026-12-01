import Link from "next/link";
import { PageIntro } from "@/components/layout";
import { ProductDirectory } from "@/components/product-directory";
import { products } from "@/lib/products";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "Our products",
  "Explore the Youtility portfolio of intelligent applications and digital utilities.",
  "/products",
);
export default function Products() {
  return (
    <>
      <PageIntro eyebrow="Our products" title="Useful by design.">
        <p>
          From a clearer day to a wider perspective. Explore software designed
          around real life.
        </p>
      </PageIntro>
      <section className="container section-bottom">
        <ProductDirectory products={products} />
        <div className="inline-note">
          <p>Good ideas don’t stand still.</p>
          <Link href="/upcoming" className="text-link">
            See what’s in development
          </Link>
        </div>
      </section>
    </>
  );
}
