import { notFound } from "next/navigation";
import { getContent } from "@/lib/server/content-repository";
import Link from "next/link";
import { PageIntro } from "@/components/layout";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "About us",
  "Meet Youtility Software Ltd, a UK-based software company building useful digital products.",
  "/about",
);
export default async function About() {
  const { settings } = await getContent();
  if (!settings.visibility.about) notFound();
  return (
    <>
      <PageIntro
        eyebrow={settings.copy.aboutCopy1}
        title={settings.copy.aboutCopy2}
      >
        <p>{settings.copy.aboutCopy3}</p>
      </PageIntro>
      <section className="dark-section section">
        <div className="container split-section">
          <p className="eyebrow">{settings.copy.aboutCopy4}</p>
          <div>
            <h2>
              {settings.copy.aboutCopy5}
              <br />
              {settings.copy.aboutCopy6}
            </h2>
            <p className="large-copy">{settings.copy.aboutCopy7}</p>
            <p>{settings.copy.aboutCopy8}</p>
          </div>
        </div>
      </section>
      <section className="container section">
        <div className="section-heading">
          <h2>{settings.copy.aboutCopy9}</h2>
        </div>
        <div className="feature-grid">
          <article>
            <h3>{settings.copy.aboutCopy10}</h3>
            <p>{settings.copy.aboutCopy11}</p>
          </article>
          <article>
            <h3>{settings.copy.aboutCopy12}</h3>
            <p>{settings.copy.aboutCopy13}</p>
          </article>
          <article>
            <h3>{settings.copy.aboutCopy14}</h3>
            <p>{settings.copy.aboutCopy15}</p>
          </article>
        </div>
      </section>
      <section className="career-band">
        <div className="container">
          <h2>{settings.copy.aboutCopy16}</h2>
          <div className="button-row">
            <Link href="/products" className="button">
              {settings.copy.aboutCopy17}
            </Link>
            <Link href="/contact" className="button secondary">
              {settings.copy.aboutCopy18}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
