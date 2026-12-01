import { getContent } from "@/lib/server/content-repository";
import { PageIntro } from "@/components/layout";
import { FormPreview } from "@/components/forms";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "Contact",
  "Business enquiries, partnerships and conversations with Youtility Software.",
  "/contact",
);
export default async function Contact() {
  const { settings } = await getContent();
  return (
    <>
      <PageIntro
        eyebrow={settings.copy.contactCopy1}
        title={settings.copy.contactCopy2}
      >
        <p>{settings.copy.contactCopy3}</p>
      </PageIntro>
      <section className="container section-bottom split-section">
        <aside>
          <h2>{settings.copy.contactCopy4}</h2>
          <p>{settings.copy.contactCopy5}</p>
          <a className="text-link" href={`mailto:${settings.businessEmail}`}>
            {settings.businessEmail}
          </a>
          <p className="muted">{settings.copy.contactCopy6}</p>
        </aside>
        <FormPreview kind="contact" />
      </section>
    </>
  );
}
