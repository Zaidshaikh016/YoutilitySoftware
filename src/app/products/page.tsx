import Link from "next/link";
import { PageIntro } from "@/components/layout";
import { ProductDirectory } from "@/components/product-directory";
import { getContent } from "@/lib/server/content-repository";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "Our products",
  "Explore the Youtility portfolio of intelligent applications and digital utilities.",
  "/products",
);
export default async function Products() {
  const { settings } = await getContent();
  const { applications: products } = await getContent();
  return (
    <>
      <PageIntro
        eyebrow={settings.copy.productsCopy1}
        title={settings.copy.directoryTitle}
      >
        <p>{settings.copy.productsCopy2}</p>
      </PageIntro>
      <section className="container section-bottom">
        <ProductDirectory products={products} />
        <div className="inline-note">
          <p>{settings.copy.productsCopy3}</p>
          <Link href="/upcoming" className="text-link">
            {settings.copy.productsCopy4}
          </Link>
        </div>
      </section>
    </>
  );
}
