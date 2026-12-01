import { PageIntro } from "@/components/layout";
import { AppCard } from "@/components/products";
import { upcomingProducts } from "@/lib/products";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "Upcoming projects",
  "A first look at the Youtility products taking shape.",
  "/upcoming",
);
export default function Upcoming() {
  return (
    <>
      <PageIntro eyebrow="In the making" title="The next chapter.">
        <p>
          New perspectives. Everyday possibilities. Discover the ideas we’re
          developing into useful software.
        </p>
      </PageIntro>
      <section className="container section-bottom">
        <div className="product-grid">
          {upcomingProducts.map((p) => (
            <AppCard key={p.id} product={p} />
          ))}
        </div>
        <p className="inline-note">
          Features and availability are subject to development. Release dates
          have not yet been confirmed.
        </p>
      </section>
    </>
  );
}
