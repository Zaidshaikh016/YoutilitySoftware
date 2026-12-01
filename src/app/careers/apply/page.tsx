import { PageIntro } from "@/components/layout";
import { FormPreview } from "@/components/forms";
import { pageMetadata } from "@/lib/seo";
export const metadata = {
  ...pageMetadata(
    "Speculative application",
    "Preview the Youtility recruitment application form.",
    "/careers/apply",
  ),
  robots: { index: false, follow: false },
};
export default function Apply() {
  return (
    <>
      <PageIntro eyebrow="Future opportunities" title="Introduce yourself.">
        <p>
          Tell us where your interests and experience could contribute.
          Applications are not yet being collected.
        </p>
      </PageIntro>
      <section className="container section-bottom narrow">
        <FormPreview kind="careers" />
      </section>
    </>
  );
}
