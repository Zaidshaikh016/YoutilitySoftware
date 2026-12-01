import { PageIntro } from "@/components/layout";
import { AppCard } from "@/components/products";
import { getContent } from "@/lib/server/content-repository";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "Upcoming projects",
  "A first look at the Youtility products taking shape.",
  "/upcoming",
);
export default async function Upcoming() {
  const { settings } = await getContent();
  const { applications } = await getContent();
  const upcomingProducts = applications.filter((a) =>
    ["coming-soon", "in-development"].includes(a.status),
  );
  return (
    <>
      <PageIntro
        eyebrow={settings.copy.upcomingEyebrow}
        title={settings.copy.upcomingTitle}
      >
        <p>{settings.copy.upcomingCopy1}</p>
      </PageIntro>
      <section className="container section-bottom">
        <div className="product-grid">
          {upcomingProducts.map((p) => (
            <AppCard key={p.id} product={p} />
          ))}
        </div>
        <p className="inline-note">{settings.copy.upcomingCopy2}</p>
      </section>
    </>
  );
}
