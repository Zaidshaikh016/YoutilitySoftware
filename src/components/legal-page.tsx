import { PageIntro } from "./layout";
export function LegalPage({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <PageIntro eyebrow="Company information" title={title} />
      <article className="container legal-copy section-bottom">
        <div className="review-notice">
          <strong>Draft for review — not a final legal notice.</strong>
          <p>
            The founder and an appropriate professional must review and complete
            this information before production launch or personal data
            collection.
          </p>
        </div>
        {children}
      </article>
    </>
  );
}
