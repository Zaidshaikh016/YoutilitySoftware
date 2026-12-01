import { PageIntro } from "@/components/layout";
import { FormPreview } from "@/components/forms";
import { pageMetadata } from "@/lib/seo";
import company from "@/content/company.json";
export const metadata = pageMetadata(
  "Contact",
  "Business enquiries, partnerships and conversations with Youtility Software.",
  "/contact",
);
export default function Contact() {
  return (
    <>
      <PageIntro eyebrow="Let’s talk" title="A conversation starts here.">
        <p>
          Partnerships, new possibilities or a question about the company. We’d
          like to hear from you.
        </p>
      </PageIntro>
      <section className="container section-bottom split-section">
        <aside>
          <h2>Business enquiries</h2>
          <p>
            For general business enquiries, use the company email below while
            the website form is being prepared.
          </p>
          <a className="text-link" href={`mailto:${company.businessEmail}`}>
            {company.businessEmail}
          </a>
          <p className="muted">
            Please don’t send CVs or sensitive personal information by email.
          </p>
        </aside>
        <FormPreview kind="contact" />
      </section>
    </>
  );
}
